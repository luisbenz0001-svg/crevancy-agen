
import React, { useState, useEffect } from 'react';
import { HistoryItem, QuizQuestion, ChatMessage } from '../types';
import { generateQuiz, chatWithCoach } from '../services/summaryService';
import { MessageSquare, BookOpen, Check, X, Send, User, Bot, ChevronLeft, PlayCircle, FileText, Loader2 } from 'lucide-react';

interface HistoryDetailsProps {
  item: HistoryItem;
  onBack: () => void;
}

const HistoryDetails: React.FC<HistoryDetailsProps> = ({ item, onBack }) => {
  const [activeTab, setActiveTab] = useState<'REPORT' | 'COACH' | 'QUIZ'>('REPORT');
  
  // Quiz State
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'ai', text: `Hello! I've analyzed your call with ${item.personaName}. What specific part would you like feedback on?` }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'QUIZ' && quiz.length === 0) {
      setQuizLoading(true);
      generateQuiz(item.transcript)
        .then(setQuiz)
        .finally(() => setQuizLoading(false));
    }
  }, [activeTab, item.transcript, quiz.length]);

  const handleSendMessage = async () => {
    if (!inputMsg.trim()) return;
    
    const userMsg = { role: 'user' as const, text: inputMsg };
    setMessages(prev => [...prev, userMsg]);
    setInputMsg('');
    setChatLoading(true);

    try {
      // Convert messages to history format for API if needed, 
      // for now just sending transcript context + prompt
      const response = await chatWithCoach(item.transcript, [], userMsg.text);
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: "Sorry, I'm having trouble connecting to the neural net." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 p-6 border-b border-slate-800 bg-slate-900/50">
        <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
           <ChevronLeft />
        </button>
        <div>
          <h2 className="text-xl font-bold text-white">{item.personaName}</h2>
          <p className="text-xs text-slate-400">{new Date(item.timestamp).toLocaleString()}</p>
        </div>
        <div className="ml-auto flex bg-slate-900 rounded-lg p-1 border border-slate-800">
           <button 
             onClick={() => setActiveTab('REPORT')}
             className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${activeTab === 'REPORT' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
           >
             Report
           </button>
           <button 
             onClick={() => setActiveTab('COACH')}
             className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${activeTab === 'COACH' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
           >
             AI Coach
           </button>
           <button 
             onClick={() => setActiveTab('QUIZ')}
             className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${activeTab === 'QUIZ' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
           >
             Quiz
           </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        
        {/* REPORT TAB */}
        {activeTab === 'REPORT' && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-white mb-2">{item.summary.score}</span>
                  <span className="text-xs text-slate-500 uppercase tracking-widest">Score</span>
               </div>
               <div className="md:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Executive Summary</h3>
                  <p className="text-slate-300">{item.summary.keyTakeaways}</p>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                 <h3 className="font-bold text-emerald-400 mb-4 text-sm uppercase tracking-wider">Strengths</h3>
                 <ul className="space-y-3">
                   {item.summary.strengths.map((s, i) => (
                     <li key={i} className="text-slate-300 text-sm flex gap-2"><Check size={16} className="text-emerald-500 shrink-0"/> {s}</li>
                   ))}
                 </ul>
              </div>
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                 <h3 className="font-bold text-rose-400 mb-4 text-sm uppercase tracking-wider">Improvements</h3>
                 <ul className="space-y-3">
                   {item.summary.weaknesses.map((s, i) => (
                     <li key={i} className="text-slate-300 text-sm flex gap-2"><X size={16} className="text-rose-500 shrink-0"/> {s}</li>
                   ))}
                 </ul>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
               <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/80 font-bold text-slate-200 flex items-center gap-2">
                 <FileText size={16} /> Transcript
               </div>
               <div className="p-6 space-y-4 max-h-96 overflow-y-auto font-mono text-sm">
                  {item.transcript.map((t, i) => (
                    <div key={i} className={`flex flex-col ${t.role === 'user' ? 'items-end' : 'items-start'}`}>
                       <span className="text-[10px] text-slate-500 mb-1 uppercase">{t.role}</span>
                       <div className={`px-4 py-2 rounded-lg max-w-[80%] ${t.role === 'user' ? 'bg-violet-600/20 text-violet-100' : 'bg-slate-800 text-slate-300'}`}>
                         {t.text}
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}

        {/* COACH TAB */}
        {activeTab === 'COACH' && (
          <div className="max-w-3xl mx-auto h-full flex flex-col bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
             <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                     {msg.role === 'ai' && <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center"><Bot size={16} className="text-white"/></div>}
                     <div className={`px-4 py-2 rounded-2xl max-w-[70%] text-sm ${msg.role === 'user' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-200'}`}>
                        {msg.text}
                     </div>
                  </div>
                ))}
                {chatLoading && (
                   <div className="flex gap-3">
                     <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center"><Bot size={16} className="text-white"/></div>
                     <div className="bg-slate-800 px-4 py-2 rounded-2xl">
                        <Loader2 size={16} className="animate-spin text-slate-400"/>
                     </div>
                   </div>
                )}
             </div>
             <div className="p-4 border-t border-slate-800 bg-slate-900 flex gap-2">
                <input 
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white focus:border-violet-500 outline-none"
                  placeholder="Ask about your performance..."
                  value={inputMsg}
                  onChange={e => setInputMsg(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                />
                <button onClick={handleSendMessage} className="p-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-colors">
                   <Send size={20} />
                </button>
             </div>
          </div>
        )}

        {/* QUIZ TAB */}
        {activeTab === 'QUIZ' && (
          <div className="max-w-2xl mx-auto">
             {quizLoading ? (
                <div className="text-center py-12">
                   <Loader2 size={32} className="animate-spin text-violet-500 mx-auto mb-4"/>
                   <p className="text-slate-400">Generating custom quiz based on your call...</p>
                </div>
             ) : (
                <div className="space-y-8">
                   {quiz.map((q, idx) => (
                     <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-4"><span className="text-violet-500 mr-2">Q{idx+1}.</span> {q.question}</h3>
                        <div className="space-y-2">
                           {q.options.map((opt, optIdx) => {
                              const isSelected = answers[q.id] === optIdx;
                              const isCorrect = q.correctAnswerIndex === optIdx;
                              const showResult = quizSubmitted;

                              let borderClass = 'border-slate-700 hover:border-violet-500';
                              if (showResult) {
                                 if (isCorrect) borderClass = 'border-emerald-500 bg-emerald-500/10';
                                 else if (isSelected && !isCorrect) borderClass = 'border-rose-500 bg-rose-500/10';
                              } else if (isSelected) {
                                 borderClass = 'border-violet-500 bg-violet-500/10';
                              }

                              return (
                                <button 
                                  key={optIdx}
                                  disabled={showResult}
                                  onClick={() => setAnswers({...answers, [q.id]: optIdx})}
                                  className={`w-full text-left p-4 rounded-xl border transition-all text-sm text-slate-300 ${borderClass}`}
                                >
                                  {opt}
                                </button>
                              )
                           })}
                        </div>
                        {quizSubmitted && (
                           <div className="mt-4 p-4 bg-slate-950 rounded-lg text-sm text-slate-400 border border-slate-800">
                              <span className="font-bold text-violet-400">Explanation:</span> {q.explanation}
                           </div>
                        )}
                     </div>
                   ))}
                   
                   {!quizSubmitted && quiz.length > 0 && (
                      <button 
                        onClick={() => setQuizSubmitted(true)}
                        className="w-full py-4 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl shadow-lg shadow-violet-500/20 transition-all"
                      >
                        Submit Answers
                      </button>
                   )}
                </div>
             )}
          </div>
        )}

      </div>
    </div>
  );
};

export default HistoryDetails;
