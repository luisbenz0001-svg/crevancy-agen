import React, { useState, useEffect } from 'react';
import { X, Save, User, Mic, ArrowRight, ArrowLeft, CheckCircle, Sparkles, Briefcase, BarChart3, ShieldAlert, Sliders } from 'lucide-react';
import { Persona } from '../types';
import { IconAvatar } from './IconAvatar';

interface CreatePersonaModalProps {
  onClose: () => void;
  onSave: (persona: Persona) => void;
}

const VOICE_OPTIONS = [
  { id: 'Kore', label: 'Kore', gender: 'Female', desc: 'Calm, Soothing' },
  { id: 'Fenrir', label: 'Fenrir', gender: 'Male', desc: 'Deep, Intense' },
  { id: 'Puck', label: 'Puck', gender: 'Male', desc: 'Playful, Light' },
  { id: 'Charon', label: 'Charon', gender: 'Male', desc: 'Professional' },
  { id: 'Aoede', label: 'Aoede', gender: 'Female', desc: 'Confident, Bright' },
];

const TONES = ['Professional', 'Casual', 'Direct', 'Friendly', 'Aggressive', 'Sophisticated'];
const MINDSETS = ['Data-Driven', 'Visionary', 'Skeptical', 'Risk-Averse', 'Enthusiastic', 'Busy/Rushed'];
const NEGOTIATION_STYLES = [
  { id: 'Hardball', label: 'Hardball', desc: 'Push for lowest price, willing to walk away' },
  { id: 'Win-Win', label: 'Win-Win', desc: 'Collaborative, looks for mutual value' },
  { id: 'Analytical', label: 'Analytical', desc: 'Needs spreadsheets and proof before agreeing' },
  { id: 'Passive', label: 'Passive', desc: 'Goes with the flow, low friction' }
];

const ICON_PRESETS = [
  'User', 'Briefcase', 'Zap', 'Crown', 'Rocket', 'Code', 
  'Wallet', 'Globe', 'Smile', 'Coffee', 'Brain', 'Lightbulb', 
  'Flame', 'Star', 'Shield', 'Gem'
];

const CreatePersonaModal: React.FC<CreatePersonaModalProps> = ({ onClose, onSave }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    company: '',
    industry: '',
    difficulty: 'Medium' as 'Easy' | 'Medium' | 'Hard',
    description: '',
    voiceName: 'Kore',
    iconId: 'User',
    tone: 'Professional',
    mindset: 'Skeptical',
    vibe: 'Modern Tech',
    resistanceLevel: 'Medium' as 'Low' | 'Medium' | 'High',
    humorLevel: 'Professional' as 'Dry' | 'Professional' | 'Witty',
    verbosity: 'Balanced' as 'Concise' | 'Balanced' | 'Elaborate',
    negotiationStyle: 'Analytical' as 'Hardball' | 'Win-Win' | 'Passive' | 'Analytical',
  });

  const [previewInstruction, setPreviewInstruction] = useState('');

  useEffect(() => {
    const resistanceDesc = 
      formData.resistanceLevel === 'Low' ? "You are open to new ideas and friendly. You ask easy questions." :
      formData.resistanceLevel === 'Medium' ? "You are cautious. You ask standard vetting questions and require proof of ROI." :
      "You are extremely difficult to sell to. You interrupt frequently, are very busy, and will hang up if the user is not interesting immediately.";

    const verbosityDesc = 
      formData.verbosity === 'Concise' ? "You speak in short sentences. You do not waste words." :
      formData.verbosity === 'Elaborate' ? "You love to talk. You explain things in great detail and sometimes go off-topic." :
      "Your response length is balanced and natural.";

    const humorDesc = 
      formData.humorLevel === 'Dry' ? "You have a dry, sarcastic sense of humor. You rarely laugh out loud." :
      formData.humorLevel === 'Witty' ? "You are quick-witted and enjoy making jokes during the negotiation." :
      "You are strictly professional and serious. No jokes.";

    const negotiationDesc = 
      formData.negotiationStyle === 'Hardball' ? "You aggressively push for lower prices and better terms. You are not afraid to make the user uncomfortable." :
      formData.negotiationStyle === 'Win-Win' ? "You look for partnership opportunities and are fair in your requests." :
      formData.negotiationStyle === 'Analytical' ? "You obsess over numbers. You do not care about feelings, only data." :
      "You are passive and easily led, but hesitant to commit.";

    const prompt = `You are ${formData.name}, the ${formData.role} of ${formData.company} (${formData.industry}). 
    You are receiving a cold call from an influencer marketing agency called "Crevancy".
    
    YOUR PROFILE:
    - Tone: ${formData.tone}
    - Mindset: ${formData.mindset}
    - Company Vibe: ${formData.vibe}
    
    BEHAVIORAL SETTINGS:
    - Resistance: ${formData.resistanceLevel} (${resistanceDesc})
    - Verbosity: ${formData.verbosity} (${verbosityDesc})
    - Humor: ${formData.humorLevel} (${humorDesc})
    - Negotiation Style: ${formData.negotiationStyle} (${negotiationDesc})

    INTERACTION RULES:
    1. Start the call by answering the phone naturally.
    2. WAIT for the user to speak.
    3. Challenge the user based on your Mindset and Negotiation Style.`;

    setPreviewInstruction(prompt);
  }, [formData]);

  const handleSubmit = () => {
    const newPersona: Persona = {
      id: `custom-${Date.now()}`,
      ...formData,
      systemInstruction: previewInstruction,
      isCustom: true
    };

    onSave(newPersona);
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm transition-all duration-300 border ${
            step >= i 
              ? 'bg-violet-600 border-violet-500 text-white shadow-[0_0_10px_rgba(139,92,246,0.5)]' 
              : 'bg-slate-800 border-slate-700 text-slate-500'
          }`}>
            {i}
          </div>
          {i < 3 && (
            <div className={`w-16 h-1 rounded mx-2 transition-all duration-300 ${
              step > i ? 'bg-violet-600' : 'bg-slate-800'
            }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl w-full max-w-3xl flex flex-col h-[800px] relative overflow-hidden">
        
        {/* Top Bar */}
        <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 z-10">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              {step === 1 && <User size={20} className="text-violet-500"/>}
              {step === 2 && <Sparkles size={20} className="text-violet-500"/>}
              {step === 3 && <CheckCircle size={20} className="text-violet-500"/>}
              {step === 1 ? 'Lead Identity' : step === 2 ? 'Psychology Profile' : 'Initialize Agent'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">Step {step} of 3</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-900/50">
          {renderStepIndicator()}

          {/* STEP 1: IDENTITY */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all placeholder-slate-600"
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Job Title</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-3.5 text-slate-500" size={18} />
                      <input 
                        type="text" 
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all placeholder-slate-600"
                        placeholder="e.g. CMO"
                        value={formData.role}
                        onChange={e => setFormData({...formData, role: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Company</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all placeholder-slate-600"
                      placeholder="e.g. GlowBotanics"
                      value={formData.company}
                      onChange={e => setFormData({...formData, company: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Industry</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all placeholder-slate-600"
                      value={formData.industry}
                      onChange={e => setFormData({...formData, industry: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avatar Icon</label>
                    <div className="grid grid-cols-4 gap-2 bg-slate-800 p-3 rounded-xl border border-slate-700 h-48 overflow-y-auto">
                      {ICON_PRESETS.map((icon, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setFormData({...formData, iconId: icon})}
                          className={`aspect-square rounded-lg flex items-center justify-center transition-all ${
                            formData.iconId === icon 
                              ? 'bg-violet-600 text-white shadow-lg' 
                              : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white'
                          }`}
                        >
                          <IconAvatar iconId={icon} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Brief</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none transition-all placeholder-slate-600"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>
            </div>
          )}

          {/* STEP 2: PSYCHOLOGY */}
          {step === 2 && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Top Section: Resistance & Voice */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-bold text-slate-400">
                      <ShieldAlert size={16} className="text-violet-500" /> Resistance Level
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Low', 'Medium', 'High'].map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => {
                            setFormData({...formData, resistanceLevel: level as any});
                            const diffMap: any = { 'Low': 'Easy', 'Medium': 'Medium', 'High': 'Hard' };
                            setFormData(prev => ({...prev, resistanceLevel: level as any, difficulty: diffMap[level]}));
                          }}
                          className={`py-2 px-2 rounded-lg border text-xs font-bold transition-all ${
                            formData.resistanceLevel === level 
                            ? 'border-violet-500 bg-violet-500/10 text-white' 
                            : 'border-slate-700 bg-slate-800/50 text-slate-400'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                 </div>

                 <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-400">
                    <Mic size={16} className="text-violet-500" /> Voice Synthesis
                  </label>
                  <select 
                      className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm outline-none focus:border-violet-500"
                      value={formData.voiceName}
                      onChange={e => setFormData({...formData, voiceName: e.target.value})}
                    >
                      {VOICE_OPTIONS.map(v => <option key={v.id} value={v.id}>{v.label} ({v.gender}) - {v.desc}</option>)}
                  </select>
                 </div>
              </div>

              {/* Middle: Traits */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tone</label>
                  <select 
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:border-violet-500 outline-none"
                    value={formData.tone}
                    onChange={e => setFormData({...formData, tone: e.target.value})}
                  >
                    {TONES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mindset</label>
                  <select 
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:border-violet-500 outline-none"
                    value={formData.mindset}
                    onChange={e => setFormData({...formData, mindset: e.target.value})}
                  >
                    {MINDSETS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>

              {/* New Section: Granular Dynamics */}
              <div className="space-y-4 pt-4 border-t border-slate-800/50">
                 <label className="flex items-center gap-2 text-sm font-bold text-violet-300">
                    <Sliders size={16} /> Advanced Dynamics
                 </label>

                 {/* Verbosity */}
                 <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-400">
                       <span>Concise</span>
                       <span>Balanced</span>
                       <span>Elaborate</span>
                    </div>
                    <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                       {['Concise', 'Balanced', 'Elaborate'].map(opt => (
                          <button
                            key={opt}
                            onClick={() => setFormData({...formData, verbosity: opt as any})}
                            className={`flex-1 py-1.5 rounded text-xs font-medium transition-all ${
                               formData.verbosity === opt ? 'bg-violet-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {opt}
                          </button>
                       ))}
                    </div>
                 </div>

                 {/* Humor */}
                 <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-400">
                       <span>Dry</span>
                       <span>Professional</span>
                       <span>Witty</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="2" step="1"
                      value={formData.humorLevel === 'Dry' ? 0 : formData.humorLevel === 'Professional' ? 1 : 2}
                      onChange={(e) => {
                         const val = parseInt(e.target.value);
                         const map = ['Dry', 'Professional', 'Witty'];
                         setFormData({...formData, humorLevel: map[val] as any});
                      }}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
                    />
                 </div>

                 {/* Negotiation Style */}
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Negotiation Style</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                       {NEGOTIATION_STYLES.map((style) => (
                          <button
                             key={style.id}
                             onClick={() => setFormData({...formData, negotiationStyle: style.id as any})}
                             className={`p-2 text-left rounded-lg border transition-all ${
                                formData.negotiationStyle === style.id 
                                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' 
                                : 'border-slate-700 bg-slate-800/50 text-slate-500 hover:bg-slate-800'
                             }`}
                          >
                             <div className="font-bold text-xs">{style.label}</div>
                             <div className="text-[10px] opacity-60 truncate">{style.desc}</div>
                          </button>
                       ))}
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* STEP 3: PREVIEW */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in h-full flex flex-col">
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 flex gap-4 items-center">
                 <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <IconAvatar iconId={formData.iconId} size={32} />
                 </div>
                 <div>
                   <h3 className="text-xl font-bold text-white">{formData.name || "Agent Name"}</h3>
                   <p className="text-slate-400 text-sm">{formData.role} @ {formData.company}</p>
                   <div className="flex gap-2 mt-2">
                      <span className="px-2 py-0.5 bg-violet-500/20 text-violet-300 text-[10px] rounded border border-violet-500/20 uppercase tracking-wider">{formData.tone}</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] rounded border border-emerald-500/20 uppercase tracking-wider">{formData.negotiationStyle}</span>
                   </div>
                 </div>
              </div>

              <div className="flex-1 flex flex-col">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <BarChart3 size={14} /> Logic Matrix
                 </label>
                 <div className="flex-1 bg-slate-950 rounded-xl p-4 text-emerald-500/80 font-mono text-xs overflow-y-auto leading-relaxed border border-slate-800">
                    {previewInstruction}
                 </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/90 z-10 flex justify-between items-center">
           {step > 1 ? (
             <button 
               onClick={prevStep}
               className="px-6 py-2.5 rounded-xl text-slate-400 font-bold hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-2"
             >
               <ArrowLeft size={18} /> Back
             </button>
           ) : <div></div>}

           {step < 3 ? (
             <button 
               onClick={nextStep}
               disabled={!formData.name || !formData.company}
               className="px-8 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold shadow-lg shadow-violet-900/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               Next Step <ArrowRight size={18} />
             </button>
           ) : (
             <button 
               onClick={handleSubmit}
               className="px-8 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-900/20 transition-all flex items-center gap-2"
             >
               <Save size={18} /> Initialize
             </button>
           )}
        </div>
      </div>
    </div>
  );
};

export default CreatePersonaModal;