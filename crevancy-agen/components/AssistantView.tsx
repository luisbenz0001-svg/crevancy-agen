
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { chatWithAssistant } from '../services/summaryService';
import { Send, Bot, User, Sparkles, Loader2, MessageSquare, Mic, MicOff } from 'lucide-react';

const AssistantView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'ai', text: "Hello! I'm your Crevancy AI Assistant. How can I help you crush your sales quota today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatWithAssistant(messages, userMsg.text);
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "I'm having trouble connecting to the mainframe. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        transcript += event.results[i][0].transcript;
      }
      // Only update if we have content to avoid clearing input on glitches
      if (transcript) {
        setInput(transcript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className="max-w-5xl mx-auto w-full h-full p-6 animate-fade-in flex flex-col">
      
      <div className="mb-6 flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-purple-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/20">
          <Bot size={24} className="text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white">AI Assistant</h2>
          <p className="text-slate-400">Your personal sales copilot</p>
        </div>
      </div>

      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col shadow-2xl relative">
        
        {/* Decorative BG */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'ai' && (
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Sparkles size={18} className="text-fuchsia-400" />
                </div>
              )}
              
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-fuchsia-600 text-white rounded-tr-none' 
                  : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
              }`}>
                {msg.text}
              </div>

              {msg.role === 'user' && (
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <User size={18} className="text-slate-400" />
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-4 justify-start">
              <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Sparkles size={18} className="text-fuchsia-400" />
              </div>
              <div className="bg-slate-800 border border-slate-700 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 text-slate-400">
                <Loader2 size={16} className="animate-spin" />
                <span className="text-xs font-mono">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-950/50 border-t border-slate-800 backdrop-blur-sm z-20">
          <div className={`relative flex items-center gap-2 bg-slate-900 border rounded-2xl p-2 transition-all shadow-lg ${isListening ? 'border-fuchsia-500 ring-1 ring-fuchsia-500/50' : 'border-slate-700 focus-within:border-fuchsia-500 focus-within:ring-1 focus-within:ring-fuchsia-500'}`}>
            <div className="pl-3 text-slate-500">
              <MessageSquare size={20} />
            </div>
            <input 
              className="flex-1 bg-transparent border-none text-white placeholder-slate-500 focus:ring-0 px-2 py-2 outline-none"
              placeholder={isListening ? "Listening..." : "Ask anything about sales, tactics, or this app..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              autoFocus
            />
            
            {/* Voice Input Button */}
            <button
              onClick={toggleVoiceInput}
              className={`p-3 rounded-xl transition-all flex items-center justify-center ${
                isListening 
                  ? 'bg-rose-500/20 text-rose-500 hover:bg-rose-500/30 animate-pulse' 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
              title="Voice Input"
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="p-3 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-600 mt-3">
            AI Assistant can make mistakes. Verify critical sales data.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AssistantView;
