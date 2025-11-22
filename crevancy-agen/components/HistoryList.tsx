import React from 'react';
import { HistoryItem } from '../types';
import { Calendar, ChevronRight, Trophy } from 'lucide-react';
import { IconAvatar } from './IconAvatar';

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ history, onSelect }) => {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-12 text-slate-500 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
        <Calendar size={48} className="mb-4 opacity-20" />
        <p>No call history recorded yet.</p>
        <p className="text-sm mt-2">Complete a simulation to see results here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {history.slice().reverse().map((item) => (
        <div 
          key={item.id}
          onClick={() => onSelect(item)}
          className="group bg-slate-900 border border-slate-800 hover:border-violet-500/30 rounded-xl p-4 flex items-center gap-4 cursor-pointer transition-all hover:bg-slate-800/50"
        >
          {/* Date Box */}
          <div className="flex-shrink-0 w-16 flex flex-col items-center justify-center bg-slate-950 rounded-lg py-2 border border-slate-800 group-hover:border-violet-500/20">
            <span className="text-xs text-slate-500 uppercase font-bold">{new Date(item.timestamp).toLocaleString('en-US', { month: 'short' })}</span>
            <span className="text-xl font-bold text-white">{new Date(item.timestamp).getDate()}</span>
          </div>

          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
             <IconAvatar iconId={item.iconId || 'User'} size={20} className="text-slate-300" />
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-bold truncate">{item.personaName}</h3>
            <p className="text-xs text-slate-500 truncate">{new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
          </div>

          {/* Score */}
          <div className="flex flex-col items-end">
            <div className={`flex items-center gap-1 font-bold ${item.summary.score >= 70 ? 'text-emerald-400' : 'text-orange-400'}`}>
              <Trophy size={14} />
              <span>{item.summary.score}</span>
            </div>
            <span className="text-[10px] text-slate-600 uppercase tracking-wider">Score</span>
          </div>

          <ChevronRight size={20} className="text-slate-600 group-hover:text-white transition-colors" />
        </div>
      ))}
    </div>
  );
};

export default HistoryList;