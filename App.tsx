import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { MOCK_USER, MOCK_HISTORY } from './constants';
import { B2CMobileApp } from './components/B2CMobileApp';
import { AdminDashboard } from './components/AdminDashboard';
import { AgentOffice } from './components/AgentOffice';

const App: React.FC = () => {
  const [mode, setMode] = useState<'b2c' | 'b2b' | 'agent_office'>('b2b'); // Default to B2B Admin
  const [userBalance, setUserBalance] = useState<number>(MOCK_USER.balance);
  const [transactions, setTransactions] = useState<typeof MOCK_HISTORY>(MOCK_HISTORY);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col selection:bg-indigo-900/50">
      {/* Top System Swapper Bar */}
      <div className="bg-slate-900 border-b border-white/[0.08] px-6 py-2.5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400 z-50">
        <div className="flex items-center gap-2">
          <Sparkles size={13} className="text-amber-400 animate-pulse" />
          <span className="font-bold tracking-tight text-white">Vibe Multi-Tenant System v3.0</span>
        </div>
        <div className="flex gap-1 bg-black/40 p-0.5 rounded-xl border border-white/[0.04]">
          <button 
            onClick={() => setMode('b2c')} 
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              mode === 'b2c' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:text-slate-300'
            }`}
          >
            📱 B2C 모바일 월렛
          </button>
          <button 
            onClick={() => setMode('b2b')} 
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              mode === 'b2b' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:text-slate-300'
            }`}
          >
            🖥️ B2B 어드민
          </button>
          <button 
            onClick={() => setMode('agent_office')} 
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              mode === 'agent_office' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:text-slate-300'
            }`}
          >
            🤖 AI 가상 개발 본부
          </button>
        </div>
      </div>

      {/* Main Mode View Container */}
      <div className="flex-1 flex flex-col bg-[#121317]">
        {mode === 'b2c' && (
          <B2CMobileApp 
            userBalance={userBalance} 
            setUserBalance={setUserBalance} 
            transactions={transactions} 
            setTransactions={setTransactions} 
          />
        )}
        {mode === 'b2b' && (
          <AdminDashboard 
            userBalance={userBalance} 
            setUserBalance={setUserBalance} 
            transactions={transactions} 
            setTransactions={setTransactions} 
          />
        )}
        {mode === 'agent_office' && (
          <AgentOffice />
        )}
      </div>
    </div>
  );
};

export default App;

export default App;
