
import React, { useEffect, useState, useRef } from 'react';
import { CallSummaryData, TranscriptItem } from '../types';
import { generateCallSummary } from '../services/summaryService';
import { CheckCircle, XCircle, Lightbulb, ArrowLeft, Trophy, Loader2, Activity } from 'lucide-react';

interface CallSummaryProps {
  transcript: TranscriptItem[];
  onBackHome: () => void;
  onAnalysisComplete: (data: CallSummaryData) => void;
}

const CallSummary: React.FC<CallSummaryProps> = ({ transcript, onBackHome, onAnalysisComplete }) => {
  const [summary, setSummary] = useState<CallSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasAnalyzed = useRef(false);

  useEffect(() => {
    const analyze = async () => {
      if (hasAnalyzed.current) return;
      hasAnalyzed.current = true;

      try {
        // Handle empty transcripts gracefully instead of throwing
        if (!transcript || transcript.length === 0) {
             const emptySummary: CallSummaryData = {
                score: 0,
                strengths: ["N/A"],
                weaknesses: ["No conversation recorded"],
                keyTakeaways: "The call ended before any dialogue could be captured.",
                coachingTip: "Check your microphone settings or try speaking louder next time."
             };
             setSummary(emptySummary);
             onAnalysisComplete(emptySummary);
             setLoading(false);
             return;
        }

        const result = await generateCallSummary(transcript);
        setSummary(result);
        onAnalysisComplete(result); // Trigger save in parent
      } catch (err: any) {
        console.error(err);
        // Fallback for API errors to prevent stuck screen
        setError(err.message || "Could not generate AI summary.");
      } finally {
        setLoading(false);
      }
    };

    analyze();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-950">
        <div className="relative mb-4">
           <div className="absolute inset-0 rounded-full bg-violet-600 blur-xl opacity-20 animate-pulse"></div>
           <Loader2 size={48} className="animate-spin text-violet-500 relative z-10" />
        </div>
        <h3 className="text-xl font-bold text-white">Processing Neural Data...</h3>
        <p className="text-slate-500 mt-2">AI Coach is analyzing your objection handling.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-950">
        <div className="p-6 bg-slate-900 border border-rose-500/30 rounded-2xl max-w-md text-center">
            <XCircle size={48} className="text-rose-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Analysis Failed</h3>
            <p className="text-rose-400 mb-6 font-mono text-sm">{error}</p>
            <button onClick={onBackHome} className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700">
                Return to Dashboard
            </button>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="max-w-5xl mx-auto p-8 pb-32 animate-fade-in">
      
      <div className="flex items-center justify-between mb-8">
         <h2 className="text-3xl font-bold text-white">Mission Report</h2>
         <button onClick={onBackHome} className="text-slate-400 hover:text-white flex items-center gap-2">
            <ArrowLeft size={18}/> Exit to Dashboard
         </button>
      </div>

      {/* Header Score Card */}
      <div className="bg-slate-900/50 backdrop-blur rounded-3xl border border-slate-800 p-8 mb-8 flex flex-col md:flex-row items-center justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-1">Overall Performance</h2>
          <p className="text-slate-400 flex items-center gap-2"><Activity size={16}/> Analysis completed successfully</p>
        </div>
        
        <div className="flex flex-col items-end relative z-10 mt-6 md:mt-0">
           <div className="flex items-baseline gap-2">
             <span className={`text-6xl font-black tracking-tighter ${summary.score >= 70 ? 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400' : summary.score === 0 ? 'text-slate-600' : 'text-orange-500'}`}>
                {summary.score}
             </span>
             <span className="text-slate-500 text-xl font-mono">/100</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Strengths */}
        <div className="bg-slate-900/50 rounded-2xl p-8 border border-slate-800/50 hover:border-emerald-500/30 transition-colors">
          <h3 className="flex items-center gap-3 font-bold text-emerald-400 mb-6 uppercase tracking-wider text-sm">
            <CheckCircle size={18} /> Successful Tactics
          </h3>
          <ul className="space-y-4">
            {summary.strengths.map((s, i) => (
              <li key={i} className="text-slate-300 text-sm flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.6)]"></span>
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="bg-slate-900/50 rounded-2xl p-8 border border-slate-800/50 hover:border-rose-500/30 transition-colors">
          <h3 className="flex items-center gap-3 font-bold text-rose-400 mb-6 uppercase tracking-wider text-sm">
            <XCircle size={18} /> Critical Errors
          </h3>
          <ul className="space-y-4">
            {summary.weaknesses.map((w, i) => (
              <li key={i} className="text-slate-300 text-sm flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 shadow-[0_0_8px_rgba(244,63,94,0.6)]"></span>
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Key Takeaways & Tip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="md:col-span-2 bg-slate-900 rounded-2xl border border-slate-800 p-8">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Mission Outcome</h4>
            <p className="text-slate-200 leading-relaxed text-lg">{summary.keyTakeaways}</p>
         </div>

         <div className="bg-gradient-to-br from-violet-900/20 to-slate-900 rounded-2xl border border-violet-500/20 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-violet-400">
               <Lightbulb size={64} />
            </div>
            <div className="relative z-10">
               <div className="w-10 h-10 bg-violet-500/20 rounded-lg flex items-center justify-center text-violet-400 mb-4">
                  <Lightbulb size={20} />
               </div>
               <h4 className="font-bold text-violet-200 mb-2">Coach's Tip</h4>
               <p className="text-violet-100/70 text-sm">{summary.coachingTip}</p>
            </div>
         </div>
      </div>
      
    </div>
  );
};

export default CallSummary;
