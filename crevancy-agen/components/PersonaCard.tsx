import React from 'react';
import { Persona } from '../types';
import { Phone, Activity, Trash2 } from 'lucide-react';
import { IconAvatar } from './IconAvatar';

interface PersonaCardProps {
  persona: Persona;
  onSelect: (persona: Persona) => void;
  onDelete?: (id: string) => void;
}

const PersonaCard: React.FC<PersonaCardProps> = ({ persona, onSelect, onDelete }) => {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Hard': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="group relative bg-slate-900 rounded-2xl border border-slate-800 hover:border-violet-500/30 overflow-hidden flex flex-col h-full transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/10 hover:-translate-y-1">
      
      {/* Decorative Gradient Blob */}
      <div className={`absolute top-0 left-0 w-full h-32 bg-gradient-to-b ${persona.isCustom ? 'from-fuchsia-900/20' : 'from-violet-900/20'} to-transparent opacity-50 group-hover:opacity-100 transition-opacity`}></div>

      {/* Delete Button for Custom Personas */}
      {persona.isCustom && onDelete && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            if(confirm('Delete this agent?')) onDelete(persona.id);
          }}
          className="absolute top-3 right-3 z-20 p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-full transition-colors"
        >
          <Trash2 size={16} />
        </button>
      )}

      <div className="relative px-6 pt-8 pb-4 z-10 flex items-start gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shadow-lg group-hover:border-violet-500/50 transition-colors">
             <IconAvatar iconId={persona.iconId} size={32} className="text-slate-200 group-hover:text-violet-400 transition-colors" />
          </div>
          {persona.isCustom && (
             <div className="absolute -top-2 -right-2 bg-fuchsia-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-900">
               NEW
             </div>
          )}
        </div>
        <div>
           <h3 className="text-lg font-bold text-white leading-tight group-hover:text-violet-300 transition-colors">{persona.name}</h3>
           <p className="text-sm text-slate-400">{persona.role}</p>
           <p className="text-xs text-slate-500">{persona.company}</p>
        </div>
      </div>
      
      <div className="px-6 pb-6 flex-1 flex flex-col">
        <div className="flex flex-wrap gap-2 mb-4">
            <span className={`px-2 py-1 rounded text-[10px] font-bold border ${getDifficultyColor(persona.difficulty)}`}>
                {persona.difficulty}
            </span>
            <span className="px-2 py-1 rounded text-[10px] font-bold border border-slate-700 bg-slate-800/50 text-slate-400 flex items-center gap-1">
                <Activity size={10} /> {persona.industry}
            </span>
        </div>
        
        {persona.isCustom && persona.tone && (
            <div className="flex flex-wrap gap-1 mb-4">
               <span className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold mr-1">Traits:</span>
               <span className="text-[10px] text-slate-300 bg-slate-800 px-1.5 rounded">{persona.tone}</span>
               <span className="text-[10px] text-slate-300 bg-slate-800 px-1.5 rounded">{persona.mindset}</span>
            </div>
        )}

        <p className="text-sm text-slate-400 mb-6 line-clamp-2 italic">"{persona.description}"</p>

        <button 
          onClick={() => onSelect(persona)}
          className="w-full mt-auto bg-slate-800 hover:bg-violet-600 text-white border border-slate-700 hover:border-violet-500 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all group-hover:shadow-lg group-hover:shadow-violet-500/20"
        >
          <Phone size={16} />
          {persona.isCustom ? 'Dial Number' : 'Start Sim'}
        </button>
      </div>
    </div>
  );
};

export default PersonaCard;