
import React from 'react';
import { Trash2, Settings as SettingsIcon, Volume2, User, Shield } from 'lucide-react';

const SettingsView: React.FC = () => {
  const handleClearData = () => {
    if (confirm('Are you sure? This will delete all created personas and call history.')) {
      localStorage.removeItem('crevancy_history');
      localStorage.removeItem('crevancy_custom_personas');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8 animate-fade-in">
      <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <SettingsIcon className="text-violet-500"/> Settings
      </h2>

      <div className="space-y-6">
        {/* Profile Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
           <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <User size={20} className="text-slate-400" /> Profile Settings
           </h3>
           <div className="grid grid-cols-2 gap-4">
              <div>
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Display Name</label>
                 <input type="text" defaultValue="Sales Agent" className="w-full mt-2 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:border-violet-500 outline-none"/>
              </div>
              <div>
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Role</label>
                 <input type="text" defaultValue="SDR" className="w-full mt-2 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:border-violet-500 outline-none"/>
              </div>
           </div>
        </div>

        {/* Audio Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
           <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Volume2 size={20} className="text-slate-400" /> Audio Configuration
           </h3>
           <p className="text-sm text-slate-400 mb-4">Input and Output devices are managed by your browser permissions. Ensure Echo Cancellation is enabled.</p>
           <div className="flex items-center gap-2 text-emerald-400 text-sm bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
              <Shield size={16} /> 
              <span>Secure WebRTC Connection Ready</span>
           </div>
        </div>

        {/* Data Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 border-rose-500/20">
           <h3 className="text-lg font-bold text-rose-400 mb-4 flex items-center gap-2">
              <Trash2 size={20} /> Danger Zone
           </h3>
           <p className="text-sm text-slate-400 mb-4">Permanently remove all local data, including history and custom agents.</p>
           <button 
             onClick={handleClearData}
             className="px-6 py-2 bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white rounded-lg transition-all font-bold text-sm"
           >
             Reset Application Data
           </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
