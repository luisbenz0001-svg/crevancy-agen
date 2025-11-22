
import React, { useState, useEffect } from 'react';
import { Persona, CallState, TranscriptItem, AppView, HistoryItem, CallSummaryData } from './types';
import { PERSONAS } from './constants';
import PersonaCard from './components/PersonaCard';
import LiveCallInterface from './components/LiveCallInterface';
import CallSummary from './components/CallSummary';
import CreatePersonaModal from './components/CreatePersonaModal';
import HistoryList from './components/HistoryList';
import HistoryDetails from './components/HistoryDetails';
import SettingsView from './components/SettingsView';
import AnalyticsView from './components/AnalyticsView';
import AssistantView from './components/AssistantView';
import { LayoutDashboard, Sparkles, History, Plus, Search, Settings, Users, BarChart2, Bot } from 'lucide-react';
import { IconAvatar } from './components/IconAvatar';

const App: React.FC = () => {
  // Navigation State
  const [currentView, setCurrentView] = useState<AppView>('DASHBOARD');
  
  // Call Logic State
  const [callState, setCallState] = useState<CallState>(CallState.IDLE);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  
  // Data State
  const [allPersonas, setAllPersonas] = useState<Persona[]>(PERSONAS);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null);

  // UI State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // --- INITIALIZATION ---
  useEffect(() => {
    // Load Personas
    const savedPersonas = localStorage.getItem('crevancy_custom_personas');
    if (savedPersonas) {
      try {
        const custom = JSON.parse(savedPersonas);
        // Ensure loaded personas have iconId (migration for old data)
        const migratedCustom = custom.map((p: any) => ({
             ...p,
             iconId: p.iconId || 'User' // Default to user if missing
        }));
        setAllPersonas([...PERSONAS, ...migratedCustom]);
      } catch (e) { console.error(e); }
    }

    // Load History
    const savedHistory = localStorage.getItem('crevancy_history');
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory);
        // Migration for history items
        const migratedHistory = parsedHistory.map((h: any) => ({
             ...h,
             iconId: h.iconId || 'User'
        }));
        setHistory(migratedHistory);
      } catch (e) { console.error(e); }
    }
  }, []);

  // --- HANDLERS ---

  const handleSelectPersona = (persona: Persona) => {
    setSelectedPersona(persona);
    setCallState(CallState.ACTIVE);
  };

  const handleEndCall = (finalTranscript: TranscriptItem[]) => {
    setTranscript(finalTranscript);
    setCallState(CallState.VIEWING_SUMMARY);
  };

  const handleSaveSummary = (summaryData: CallSummaryData) => {
    if (!selectedPersona) return;

    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      personaId: selectedPersona.id,
      personaName: selectedPersona.name,
      iconId: selectedPersona.iconId,
      transcript: transcript,
      summary: summaryData
    };

    const updatedHistory = [...history, newItem];
    setHistory(updatedHistory);
    localStorage.setItem('crevancy_history', JSON.stringify(updatedHistory));
  };

  const handleBackHome = () => {
    setCallState(CallState.IDLE);
    setSelectedPersona(null);
    setTranscript([]);
    setCurrentView('HISTORY'); // Redirect to history after call to see result
  };

  const handleSavePersona = (newPersona: Persona) => {
    const updatedList = [...allPersonas, newPersona];
    setAllPersonas(updatedList);
    const customOnly = updatedList.filter(p => p.isCustom);
    localStorage.setItem('crevancy_custom_personas', JSON.stringify(customOnly));
    setIsCreateModalOpen(false);
  };

  const handleDeletePersona = (id: string) => {
    const updatedList = allPersonas.filter(p => p.id !== id);
    setAllPersonas(updatedList);
    const customOnly = updatedList.filter(p => p.isCustom);
    localStorage.setItem('crevancy_custom_personas', JSON.stringify(customOnly));
  };

  // Filter Logic
  const filteredPersonas = allPersonas.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.industry.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- RENDER HELPERS ---

  const renderMainContent = () => {
    // If we are drilling down into history details
    if (currentView === 'HISTORY' && selectedHistoryItem) {
      return <HistoryDetails item={selectedHistoryItem} onBack={() => setSelectedHistoryItem(null)} />;
    }

    switch (currentView) {
      case 'DASHBOARD':
      case 'AGENTS':
        return (
          <div className="max-w-7xl mx-auto w-full px-6 py-10 animate-fade-in">
            {/* Hero Section (Only on Dashboard) */}
            {currentView === 'DASHBOARD' && (
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                   <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-500/10 text-violet-400 rounded-full text-xs font-bold uppercase tracking-wider mb-3 border border-violet-500/20">
                    <Sparkles size={12} /> AI Simulation Platform
                  </div>
                  <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
                    Outreach <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">Training</span>
                  </h1>
                  <p className="text-slate-400 max-w-xl">
                    Select a persona to simulate a realistic sales call. Test your pitch against different personality types.
                  </p>
                </div>

                 {/* Search Bar */}
                 <div className="relative w-full md:w-96 group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full opacity-20 group-hover:opacity-50 blur transition duration-200"></div>
                    <div className="relative bg-slate-900 rounded-full flex items-center">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-500" />
                      </div>
                      <input
                        type="text"
                        className="block w-full pl-11 pr-4 py-3 bg-transparent border-none rounded-full text-slate-200 placeholder-slate-500 focus:ring-0"
                        placeholder="Search agents..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
              </div>
            )}

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <div 
                onClick={() => setIsCreateModalOpen(true)}
                className="group h-full min-h-[340px] bg-slate-900/30 border border-dashed border-slate-700 rounded-2xl hover:border-violet-500/50 hover:bg-slate-800/50 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center text-slate-500 hover:text-violet-400 relative overflow-hidden"
              >
                 <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <div className="w-16 h-16 rounded-xl bg-slate-800 group-hover:bg-violet-500/20 flex items-center justify-center mb-4 transition-colors border border-slate-700 group-hover:border-violet-500/30">
                    <Plus size={28} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-300 group-hover:text-white">Create Agent</h3>
                 <p className="text-xs text-slate-500 mt-1">Custom Scenario</p>
              </div>

              {filteredPersonas.map(p => (
                <PersonaCard 
                  key={p.id} 
                  persona={p} 
                  onSelect={handleSelectPersona} 
                  onDelete={handleDeletePersona}
                />
              ))}
            </div>
          </div>
        );

      case 'HISTORY':
        return (
          <div className="max-w-5xl mx-auto w-full px-6 py-10 animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-8">Call History</h2>
            <HistoryList 
              history={history} 
              onSelect={(item) => setSelectedHistoryItem(item)} 
            />
          </div>
        );

      case 'ANALYTICS':
        return <AnalyticsView history={history} />;
      
      case 'ASSISTANT':
        return <AssistantView />;

      case 'SETTINGS':
        return <SettingsView />;
        
      default:
        return null;
    }
  };

  // --- VIEW RENDER ---

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans text-slate-200 overflow-hidden">
      
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/50 backdrop-blur-xl border-r border-slate-800 flex flex-col hidden md:flex z-20">
        <div className="h-20 flex items-center px-6 border-b border-slate-800/50">
          <div className="w-8 h-8 bg-gradient-to-tr from-violet-600 to-fuchsia-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-violet-500/20 mr-3">
            C
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Crevancy
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'ASSISTANT', label: 'AI Assistant', icon: Bot },
            { id: 'AGENTS', label: 'Agents', icon: Users },
            { id: 'HISTORY', label: 'Call History', icon: History },
            { id: 'ANALYTICS', label: 'Analytics', icon: BarChart2 },
          ].map((item) => (
             <button 
               key={item.id}
               onClick={() => {
                 setCurrentView(item.id as AppView);
                 setSelectedHistoryItem(null);
               }}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                 currentView === item.id 
                   ? 'bg-slate-800 text-white shadow-inner border border-slate-700' 
                   : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
               }`}
             >
               <item.icon size={18} /> {item.label}
             </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/50">
           <button 
             onClick={() => setCurrentView('SETTINGS')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                currentView === 'SETTINGS'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
             }`}
           >
            <Settings size={18} /> Settings
          </button>
           <div className="mt-4 flex items-center gap-3 px-4">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 border-2 border-slate-900 flex items-center justify-center">
                <IconAvatar iconId="User" size={16} className="text-white" />
             </div>
             <div className="flex flex-col">
                <span className="text-xs font-bold text-white">Admin User</span>
                <span className="text-[10px] text-slate-500">Pro Plan</span>
             </div>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-y-auto h-screen">
        
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-4 sticky top-0 z-30 shrink-0">
           <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
              <span className="font-bold text-white">Crevancy</span>
           </div>
           <button onClick={() => setCurrentView('DASHBOARD')}><LayoutDashboard className="text-slate-400"/></button>
        </header>

        {/* Active Call Overlay */}
        {callState === CallState.ACTIVE && selectedPersona && (
          <div className="fixed inset-0 z-50 bg-slate-950">
             <LiveCallInterface 
                persona={selectedPersona} 
                onEndCall={handleEndCall}
                onCancel={handleBackHome} 
             />
          </div>
        )}

        {/* Summary Overlay */}
        {callState === CallState.VIEWING_SUMMARY && (
          <div className="fixed inset-0 z-50 bg-slate-950 overflow-y-auto">
            <CallSummary 
              transcript={transcript} 
              onBackHome={handleBackHome}
              onAnalysisComplete={handleSaveSummary}
            />
          </div>
        )}

        {/* Main View Logic (Only visible if no active call/summary) */}
        {callState === CallState.IDLE && renderMainContent()}

      </main>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <CreatePersonaModal 
          onClose={() => setIsCreateModalOpen(false)} 
          onSave={handleSavePersona} 
        />
      )}
    </div>
  );
};

export default App;