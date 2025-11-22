import React, { useEffect, useRef, useState } from 'react';
import { Persona, TranscriptItem } from '../types';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Mic, Phone, PhoneOff, ArrowLeft, Signal, Volume2, AlertCircle } from 'lucide-react';
import { base64ToBytes, bytesToBase64, float32ToInt16, pcmToAudioBuffer } from '../services/audioUtils';
import { IconAvatar } from './IconAvatar';

interface LiveCallInterfaceProps {
  persona: Persona;
  onEndCall: (transcript: TranscriptItem[]) => void;
  onCancel?: () => void;
}

const LiveCallInterface: React.FC<LiveCallInterfaceProps> = ({ persona, onEndCall, onCancel }) => {
  // Call Status: 'IDLE' | 'DIALING' | 'CONNECTED' | 'ENDED'
  const [callStatus, setCallStatus] = useState<string>('IDLE');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isTalking, setIsTalking] = useState<boolean>(false);
  const [isInterrupted, setIsInterrupted] = useState<boolean>(false);
  const [duration, setDuration] = useState<number>(0);
  const [micVolume, setMicVolume] = useState<number>(0);
  
  const transcriptRef = useRef<TranscriptItem[]>([]);
  const [liveTranscript, setLiveTranscript] = useState<TranscriptItem[]>([]);

  // Transcription Buffers
  const userTranscriptBuffer = useRef<string>("");
  const modelTranscriptBuffer = useRef<string>("");

  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const streamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mountedRef = useRef<boolean>(true);
  const sessionRef = useRef<any>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cleanup();
    };
  }, []);

  useEffect(() => {
    let timer: any;
    if (callStatus === 'CONNECTED') {
      timer = setInterval(() => {
        if (mountedRef.current) {
          setDuration(d => d + 1);
        }
      }, 1000);
    }
    return () => {
      clearInterval(timer);
    };
  }, [callStatus]);

  const cleanup = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      try { scriptProcessorRef.current.disconnect(); } catch (e) {}
      scriptProcessorRef.current = null;
    }
    if (inputContextRef.current && inputContextRef.current.state !== 'closed') {
      inputContextRef.current.close();
      inputContextRef.current = null;
    }
    sourcesRef.current.forEach(source => {
        try { source.stop(); } catch (e) {}
    });
    sourcesRef.current.clear();
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (sessionRef.current) {
        try { sessionRef.current.close(); } catch (e) {}
        sessionRef.current = null;
    }
  };

  const calculateRMS = (inputData: Float32Array) => {
    let sum = 0;
    for (let i = 0; i < inputData.length; i++) {
      sum += inputData[i] * inputData[i];
    }
    return Math.sqrt(sum / inputData.length);
  };

  const startDialing = async () => {
    try {
      if (!import.meta.env.VITE_GEMINI_API_KEY) {
        setStatusMessage("Error: API Key Missing");
        return;
      }
      cleanup();
      setCallStatus('DIALING');
      setStatusMessage('Initiating Secure Line...');

      // Reset transcripts
      transcriptRef.current = [];
      setLiveTranscript([]);
      userTranscriptBuffer.current = "";
      modelTranscriptBuffer.current = "";

      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      
      try {
        // Input context for microphone
        inputContextRef.current = new AudioContextClass({ sampleRate: 16000 });
        // Output context for playback - Gemini standard is 24000
        audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
      } catch (e) {
        setStatusMessage("Audio Init Failed");
        return;
      }
      
      const inputSampleRate = inputContextRef.current.sampleRate;

      let stream: MediaStream;
      try {
        // CRITICAL: Enable echoCancellation to prevent the AI from hearing itself and cutting off (muting)
        stream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
                sampleRate: 16000,
                channelCount: 1,
                echoCancellation: true,
                autoGainControl: true,
                noiseSuppression: true
            } 
        });
        streamRef.current = stream;
      } catch (err) {
        setStatusMessage("Microphone Access Denied");
        setCallStatus('IDLE');
        return;
      }

      let resolveSession: (s: any) => void;
      const sessionReadyPromise = new Promise<any>(resolve => resolveSession = resolve);

      const config = {
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: async () => {
            if (!mountedRef.current) return;
            if (!inputContextRef.current || !audioContextRef.current) return;

            setCallStatus('CONNECTED');
            setStatusMessage('Encrypted Connection Active');
            
            try {
              if (inputContextRef.current.state === 'suspended') await inputContextRef.current.resume();
              if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
            } catch (e) { console.error("Audio resume failed", e); }

            try {
                const source = inputContextRef.current.createMediaStreamSource(stream);
                const processor = inputContextRef.current.createScriptProcessor(4096, 1, 1);
                scriptProcessorRef.current = processor;

                processor.onaudioprocess = (e) => {
                    if (!mountedRef.current) return;
                    const inputData = e.inputBuffer.getChannelData(0);
                    
                    // Noise Gate: If volume is too low, send silence to prevent echo loops
                    const rms = calculateRMS(inputData);
                    setMicVolume(rms); // For visualizer
                    
                    // Threshold 0.01 helps filter out quiet background noise/echoes
                    if (rms < 0.01) {
                        inputData.fill(0);
                    }

                    const pcmInt16 = float32ToInt16(inputData);
                    const pcmUint8 = new Uint8Array(pcmInt16.buffer);
                    const base64 = bytesToBase64(pcmUint8);
                    
                    sessionReadyPromise.then(session => {
                        if (mountedRef.current && session) {
                            try {
                                session.sendRealtimeInput({
                                    media: { mimeType: `audio/pcm;rate=${inputSampleRate}`, data: base64 }
                                });
                            } catch (sendError) {}
                        }
                    });
                };

                source.connect(processor);
                processor.connect(inputContextRef.current.destination);
            } catch (err) {
                console.error("Audio processing setup failed", err);
                setCallStatus('IDLE');
                cleanup();
            }
          },
          onmessage: async (message: LiveServerMessage) => {
            if (!mountedRef.current) return;

            const content = message.serverContent;
            if (!content) return;

            // --- Transcription Handling ---
            if (content.inputTranscription?.text) {
               userTranscriptBuffer.current += content.inputTranscription.text;
            }
            if (content.outputTranscription?.text) {
               modelTranscriptBuffer.current += content.outputTranscription.text;
            }

            if (content.turnComplete) {
               let updated = false;
               if (userTranscriptBuffer.current.trim()) {
                   transcriptRef.current.push({ 
                       role: 'user', 
                       text: userTranscriptBuffer.current.trim(), 
                       timestamp: Date.now() 
                   });
                   userTranscriptBuffer.current = "";
                   updated = true;
               }
               if (modelTranscriptBuffer.current.trim()) {
                   transcriptRef.current.push({ 
                       role: 'model', 
                       text: modelTranscriptBuffer.current.trim(), 
                       timestamp: Date.now() 
                   });
                   modelTranscriptBuffer.current = "";
                   updated = true;
               }
               if (updated) {
                   setLiveTranscript([...transcriptRef.current]);
               }
            }
            
            // --- Audio Output Handling ---
            const audioData = content.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
              
              // Safety check: Resume context if it unexpectedly suspended (Chrome policy)
              if (audioContextRef.current.state === 'suspended') {
                 await audioContextRef.current.resume();
              }

              setIsTalking(true);
              const pcmBytes = base64ToBytes(audioData);
              const audioBuffer = await pcmToAudioBuffer(pcmBytes, audioContextRef.current);
              
              const source = audioContextRef.current.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(audioContextRef.current.destination);
              
              const ctxTime = audioContextRef.current.currentTime;
              // Add a tiny buffer (50ms) to prevent "catch up" glitches if scheduling is tight
              // If nextStartTime is in the past (underrun), reset to now + buffer
              const startTime = Math.max(nextStartTimeRef.current, ctxTime + 0.05);
              
              source.start(startTime);
              nextStartTimeRef.current = startTime + audioBuffer.duration;
              
              sourcesRef.current.add(source);
              source.onended = () => {
                sourcesRef.current.delete(source);
                // Only set not talking if queue is truly empty
                if (sourcesRef.current.size === 0) setIsTalking(false);
              };
            }

            // --- Interruption Handling ---
            if (content.interrupted) {
              // User interrupted the model - stop audio immediately
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0; // Reset timeline
              setIsTalking(false);
              
              // Capture partial transcript if available
              if (modelTranscriptBuffer.current.trim()) {
                  transcriptRef.current.push({ 
                      role: 'model', 
                      text: modelTranscriptBuffer.current.trim() + "...", 
                      timestamp: Date.now() 
                  });
                  modelTranscriptBuffer.current = "";
                  setLiveTranscript([...transcriptRef.current]);
              }
              
              // Trigger visual feedback
              setIsInterrupted(true);
              setTimeout(() => {
                 if (mountedRef.current) setIsInterrupted(false);
              }, 2000);
            }
          },
          onerror: (e: any) => {
            if (mountedRef.current) {
                console.error("Session error:", e);
                setCallStatus('IDLE');
                setStatusMessage("Connection Interrupted");
                cleanup();
            }
          },
          onclose: () => {
            if (mountedRef.current) {
                setCallStatus('ENDED');
            }
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
             voiceConfig: { prebuiltVoiceConfig: { voiceName: persona.voiceName || 'Puck' } }
          },
          systemInstruction: `${persona.systemInstruction}
          CRITICAL:
          1. You are ANSWERING a phone call. You are the receiver.
          2. Your first response must be answering the phone.
          3. WAIT for the caller to speak after you answer.`
        }
      };

      const connectPromise = ai.live.connect(config);
      const session = await connectPromise;
      sessionRef.current = session;
      resolveSession(session);

    } catch (error: any) {
      console.error("Connection initialization error:", error);
      if (mountedRef.current) {
        setCallStatus('IDLE');
        setStatusMessage("Connection Failed");
        cleanup();
      }
    }
  };

  const handleEndCall = () => {
    // Flush any remaining buffers to transcript
    if (userTranscriptBuffer.current.trim()) {
        transcriptRef.current.push({ 
            role: 'user', 
            text: userTranscriptBuffer.current.trim(), 
            timestamp: Date.now() 
        });
    }
    if (modelTranscriptBuffer.current.trim()) {
        transcriptRef.current.push({ 
            role: 'model', 
            text: modelTranscriptBuffer.current.trim(), 
            timestamp: Date.now() 
        });
    }

    cleanup();
    onEndCall(transcriptRef.current);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 text-white overflow-hidden relative">
      
      {/* Background Cyber-Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-10"
           style={{ backgroundImage: 'linear-gradient(rgba(99, 102, 241, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      </div>
      
      <div className="absolute inset-0 bg-radial-gradient from-slate-900/0 to-slate-950 pointer-events-none"></div>

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between p-6">
        {callStatus === 'IDLE' && onCancel ? (
           <button onClick={onCancel} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
               <ArrowLeft size={20} /> <span className="text-sm font-bold tracking-wide">ABORT</span>
           </button>
        ) : (
           <div className="flex items-center gap-2 text-slate-500">
              <Signal size={16} className={callStatus === 'CONNECTED' ? "text-green-500 animate-pulse" : ""} />
              <span className="text-xs font-mono uppercase">{callStatus}</span>
           </div>
        )}
        
        <div className="flex flex-col items-end">
           <span className="text-xs font-mono text-slate-500">SECURE CONNECTION</span>
           <span className="text-xl font-mono text-violet-400 font-bold">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Main HUD */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10">
        
        {/* Interrupted Toast */}
        <div className={`absolute top-10 left-1/2 -translate-x-1/2 bg-rose-500/90 text-white px-4 py-2 rounded-full font-bold text-xs tracking-widest uppercase flex items-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.5)] transition-all duration-300 ${isInterrupted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
           <AlertCircle size={16} /> Interrupted
        </div>

        {/* Avatar Ring System */}
        <div className="relative mb-12 group">
           {/* Rotating Rings */}
           <div className={`absolute inset-0 rounded-full border border-violet-500/30 scale-150 ${callStatus === 'CONNECTED' ? 'animate-[spin_10s_linear_infinite]' : ''}`}></div>
           <div className={`absolute inset-0 rounded-full border border-dashed border-cyan-500/20 scale-125 ${callStatus === 'CONNECTED' ? 'animate-[spin_15s_linear_infinite_reverse]' : ''}`}></div>
           
           {/* Glow Effect when Talking */}
           <div className={`absolute inset-0 rounded-full bg-violet-500 blur-2xl transition-opacity duration-200 ${isTalking ? 'opacity-40' : 'opacity-0'}`}></div>

           {/* Main Avatar */}
           <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-slate-800 shadow-2xl bg-slate-900 flex items-center justify-center">
              <IconAvatar iconId={persona.iconId} size={80} className="text-slate-400" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent pointer-events-none"></div>
           </div>
           
           {/* Status Badge */}
           <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-slate-900/90 border border-slate-700 rounded-full backdrop-blur-md flex items-center gap-2 shadow-lg">
              <div className={`w-2 h-2 rounded-full ${callStatus === 'CONNECTED' ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`}></div>
              <span className="text-xs font-bold text-slate-300 tracking-wider uppercase">{persona.name}</span>
           </div>
        </div>

        {/* Audio Visualizer (CSS Animation) */}
        <div className="h-16 flex items-center justify-center gap-1.5 mb-8">
          {callStatus === 'CONNECTED' && [...Array(20)].map((_, i) => (
             <div 
               key={i}
               className={`w-1.5 bg-gradient-to-t from-violet-600 to-cyan-400 rounded-full transition-all duration-75 ${isTalking ? 'animate-wave-cyber' : 'h-1 opacity-20'}`}
               style={{ 
                 height: isTalking 
                    ? `${Math.max(4, Math.random() * 40 + 10)}px` 
                    : `${Math.max(4, micVolume * 200)}px`, // React to mic volume when user speaks
                 animationDelay: `${i * 0.02}s`
               }}
             />
          ))}
        </div>

        {/* Transcript / Status Display */}
        <div className="w-full max-w-2xl px-6 text-center min-h-[80px]">
            {callStatus === 'DIALING' && (
               <p className="text-violet-400 animate-pulse font-mono">ESTABLISHING UPLINK...</p>
            )}
            {callStatus === 'CONNECTED' && liveTranscript.length > 0 && (
               <p className="text-lg md:text-xl font-medium text-slate-200 leading-relaxed animate-fade-in drop-shadow-lg">
                  "{liveTranscript[liveTranscript.length - 1].text}"
               </p>
            )}
            {callStatus === 'CONNECTED' && liveTranscript.length === 0 && (
               <p className="text-slate-600 font-mono text-sm">LISTENING FOR INPUT...</p>
            )}
            {statusMessage && callStatus === 'IDLE' && (
               <p className="text-rose-400 font-mono text-sm">{statusMessage}</p>
            )}
        </div>

      </div>

      {/* Controls Dock */}
      <div className="relative z-20 pb-12 pt-6 flex justify-center items-center gap-8 bg-gradient-to-t from-slate-950 to-transparent">
        
        {/* Mute Button */}
        <button disabled={callStatus !== 'CONNECTED'} className="p-4 rounded-full bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700 transition-all disabled:opacity-30">
           <Mic size={24} />
        </button>

        {/* Main Action Button */}
        {callStatus === 'IDLE' || callStatus === 'ENDED' ? (
           <button 
             onClick={startDialing}
             className="group relative flex items-center justify-center w-20 h-20 bg-green-600 hover:bg-green-500 text-white rounded-full shadow-[0_0_30px_rgba(34,197,94,0.4)] transition-all transform hover:scale-105 active:scale-95"
           >
             <div className="absolute inset-0 rounded-full border border-white/20 animate-ping opacity-20"></div>
             <Phone size={32} fill="currentColor" />
           </button>
        ) : (
           <button 
             onClick={handleEndCall}
             className="group relative flex items-center justify-center w-20 h-20 bg-red-600 hover:bg-red-500 text-white rounded-full shadow-[0_0_30px_rgba(239,68,68,0.4)] transition-all transform hover:scale-105 active:scale-95"
           >
             <PhoneOff size={32} fill="currentColor" />
           </button>
        )}

        {/* Settings / Volume */}
        <button disabled={callStatus !== 'CONNECTED'} className="p-4 rounded-full bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700 transition-all disabled:opacity-30">
           <Volume2 size={24} />
        </button>

      </div>

      <style>{`
        @keyframes wave-cyber {
            0%, 100% { transform: scaleY(1); opacity: 0.5; }
            50% { transform: scaleY(2.5); opacity: 1; }
        }
        .animate-wave-cyber {
            animation: wave-cyber 0.5s ease-in-out infinite;
        }
        .animate-fade-in {
            animation: fadeIn 0.5s ease-out forwards;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default LiveCallInterface;