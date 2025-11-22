
import React from 'react';
import { HistoryItem } from '../types';
import { TrendingUp, BarChart2, Clock, Target, Trophy } from 'lucide-react';

interface AnalyticsViewProps {
  history: HistoryItem[];
}

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ history }) => {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500">
        <BarChart2 size={48} className="mb-4 opacity-20" />
        <p>No data available. Complete some calls to view analytics.</p>
      </div>
    );
  }

  const avgScore = Math.round(history.reduce((acc, curr) => acc + curr.summary.score, 0) / history.length);
  const totalCalls = history.length;
  const bestScore = Math.max(...history.map(h => h.summary.score));
  
  // Simple chart data (last 7 calls)
  const recentHistory = history.slice().reverse().slice(0, 10).reverse();

  return (
    <div className="max-w-5xl mx-auto p-8 animate-fade-in">
       <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <TrendingUp className="text-violet-500"/> Performance Analytics
      </h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
         <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 relative overflow-hidden">
            <div className="absolute right-0 top-0 p-6 opacity-10 text-violet-500"><Target size={64}/></div>
            <p className="text-sm text-slate-500 uppercase font-bold mb-1">Average Score</p>
            <p className="text-4xl font-black text-white">{avgScore}</p>
         </div>
         <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 relative overflow-hidden">
            <div className="absolute right-0 top-0 p-6 opacity-10 text-emerald-500"><Trophy size={64} /></div>
            <p className="text-sm text-slate-500 uppercase font-bold mb-1">Best Performance</p>
            <p className="text-4xl font-black text-white">{bestScore}</p>
         </div>
         <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 relative overflow-hidden">
            <div className="absolute right-0 top-0 p-6 opacity-10 text-blue-500"><Clock size={64} /></div>
            <p className="text-sm text-slate-500 uppercase font-bold mb-1">Total Simulations</p>
            <p className="text-4xl font-black text-white">{totalCalls}</p>
         </div>
      </div>

      {/* Chart Container */}
      <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800">
         <h3 className="text-lg font-bold text-white mb-6">Recent Progress</h3>
         <div className="h-64 flex items-end justify-between gap-2 sm:gap-4">
            {recentHistory.map((h, i) => {
               const height = `${h.summary.score}%`;
               const color = h.summary.score >= 80 ? 'bg-emerald-500' : h.summary.score >= 60 ? 'bg-violet-500' : 'bg-orange-500';
               
               return (
                 <div key={h.id} className="flex flex-col items-center flex-1 group">
                    <div className="relative w-full flex justify-center items-end h-full">
                       <div 
                         style={{ height }} 
                         className={`w-full max-w-[40px] rounded-t-lg ${color} opacity-80 group-hover:opacity-100 transition-all relative group-hover:shadow-[0_0_15px_rgba(139,92,246,0.4)]`}
                       >
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs font-bold py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity border border-slate-700">
                             {h.summary.score}
                          </div>
                       </div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-3 truncate w-full text-center">{new Date(h.timestamp).toLocaleDateString(undefined, {day:'numeric', month:'numeric'})}</p>
                 </div>
               )
            })}
         </div>
      </div>
    </div>
  );
};

export default AnalyticsView;