
import React, { useState, useMemo } from 'react';
import { Home, History, Wallet, User, Bell, ChevronRight, Plus, CreditCard, Send, Headphones, Sparkles, TrendingUp } from 'lucide-react';
import { MOCK_USER, MOCK_HISTORY, PLANS } from './constants';
import { MembershipCard } from './components/MembershipCard';
import { HistoryList } from './components/HistoryList';
import { PlanSelector } from './components/PlanSelector';
import { SupportSection } from './components/SupportSection';
import { TierType } from './types';
import { AgentOffice } from './components/AgentOffice';

type Tab = 'home' | 'history' | 'charge';

// New Component: Visualizes the Value of the Membership
const SavingsInsightWidget = ({ transactions }: { transactions: typeof MOCK_HISTORY }) => {
  // Calculate this month's savings (Assuming current month is May 2024 for Mock Data)
  const currentMonth = '2024.05';
  
  const monthlyStats = useMemo(() => {
    return transactions
      .filter(t => t.date.startsWith(currentMonth) && t.type === 'usage' && t.savedAmount)
      .reduce((acc, curr) => ({
        totalSaved: acc.totalSaved + (curr.savedAmount || 0),
        originalTotal: acc.originalTotal + (curr.originalPrice || 0)
      }), { totalSaved: 0, originalTotal: 0 });
  }, [transactions]);

  // If no savings, don't show or show teaser
  if (monthlyStats.totalSaved === 0) return null;

  return (
    <div className="mx-6 mb-6">
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-4 shadow-lg text-white relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        
        <div className="relative z-10 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold mb-1 uppercase tracking-wider">
              <Sparkles size={12} />
              Monthly Benefit
            </div>
            <p className="text-slate-300 text-xs font-light mb-0.5">
              이번 달 혜택으로 아낀 금액
            </p>
            <div className="flex items-baseline gap-1">
               <span className="text-2xl font-bold font-inter text-white">
                 {monthlyStats.totalSaved.toLocaleString()}
               </span>
               <span className="text-sm font-medium text-slate-400">원</span>
            </div>
          </div>

          <div className="text-right">
             <div className="bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
               <div className="flex items-center gap-1 text-[10px] text-slate-300 mb-0.5">
                 <TrendingUp size={10} />
                 <span>ROI (체감 할인율)</span>
               </div>
               <span className="text-lg font-bold text-amber-300">
                 {Math.round((monthlyStats.totalSaved / monthlyStats.originalTotal) * 100)}%
               </span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [mode, setMode] = useState<'b2c' | 'b2b'>('b2b'); // Default to B2B so the AI Office and Emulator are visible immediately
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [selectedPlan, setSelectedPlan] = useState<TierType | null>(null);

  // Tab Navigation with minimal aesthetic
  const BottomNav = () => (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 pb-safe pt-2 z-50 max-w-md mx-auto px-6 h-[80px]">
      <ul className="flex justify-between items-center h-full pb-2">
        {[
          { id: 'home', icon: Home, label: 'Wallet' },
          { id: 'history', icon: History, label: 'Activity' },
          { id: 'charge', icon: Wallet, label: 'Top Up' },
        ].map((item) => (
          <li key={item.id} className="flex-1">
            <button
              onClick={() => setActiveTab(item.id as Tab)}
              className={`w-full flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 ${
                activeTab === item.id 
                  ? 'text-slate-900 -translate-y-1' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} />
              <span className="text-[10px] font-medium mt-1 font-inter">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col selection:bg-indigo-900/50">
      {/* Top System Swapper Bar */}
      <div className="bg-slate-900 border-b border-white/[0.08] px-6 py-2.5 flex justify-between items-center text-xs text-slate-400 z-50">
        <div className="flex items-center gap-2">
          <Sparkles size={13} className="text-amber-400 animate-pulse" />
          <span className="font-bold tracking-tight text-white">Vibe Multi-Tenant System v2.0</span>
        </div>
        <div className="flex gap-1 bg-black/40 p-0.5 rounded-xl border border-white/[0.04]">
          <button 
            onClick={() => setMode('b2c')} 
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              mode === 'b2c' ? 'bg-indigo-650 text-white shadow-lg' : 'hover:text-slate-300'
            }`}
          >
            📱 B2C 모바일 월렛
          </button>
          <button 
            onClick={() => setMode('b2b')} 
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              mode === 'b2b' ? 'bg-indigo-650 text-white shadow-lg' : 'hover:text-slate-300'
            }`}
          >
            🖥️ B2B 어드민 / 에이전트 본부
          </button>
        </div>
      </div>

      {mode === 'b2b' ? (
        <AgentOffice />
      ) : (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex justify-center w-full">
          <div className="w-full max-w-md bg-slate-50 min-h-screen relative flex flex-col">
            
            {/* Minimal Header */}
            <header className="sticky top-0 z-40 bg-slate-50/80 backdrop-blur-md px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center text-white font-serif font-bold text-xs italic border border-slate-700">
                  H
                </div>
                <h1 className="text-base font-bold tracking-tight text-slate-900">헤어더뷰 발산역점</h1>
              </div>
              <div className="flex gap-3">
                <button className="p-2 -mr-2 text-slate-400 hover:text-slate-900 transition-colors rounded-full" aria-label="알림">
                  <Bell size={20} />
                </button>
                <button className="p-2 -mr-2 text-slate-400 hover:text-slate-900 transition-colors rounded-full" aria-label="내 정보">
                  <User size={20} />
                </button>
              </div>
            </header>

            {/* Content Area */}
            <main className="flex-1 flex flex-col relative">
              
              {/* HOME TAB */}
              {activeTab === 'home' && (
                <>
                  <section className="px-6 pt-4 pb-4 z-10">
                    <MembershipCard user={MOCK_USER} />
                  </section>

                  <div className="flex-1 bg-white rounded-t-[2.5rem] shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)] relative z-0 animate-slide-up pb-24">
                    <div className="w-full flex justify-center pt-3 pb-4">
                      <div className="w-12 h-1.5 bg-slate-100 rounded-full" />
                    </div>

                    <SavingsInsightWidget transactions={MOCK_HISTORY} />

                    <div className="px-6 pb-6 space-y-8">
                      <div className="grid grid-cols-2 gap-4">
                        <button 
                          onClick={() => setActiveTab('charge')}
                          className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-slate-100 active:scale-[0.98] transition-all group"
                        >
                          <span className="text-sm font-semibold text-slate-700">충전하기</span>
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform">
                            <Plus size={16} strokeWidth={3} />
                          </div>
                        </button>
                        <button className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-slate-100 active:scale-[0.98] transition-all group">
                          <span className="text-sm font-semibold text-slate-700">양도하기</span>
                          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-200 group-hover:scale-110 transition-transform">
                            <Send size={14} strokeWidth={2.5} className="ml-0.5" />
                          </div>
                        </button>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-5">
                          <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
                          <button 
                            onClick={() => setActiveTab('history')}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors bg-blue-50 px-3 py-1 rounded-full"
                          >
                            View All
                          </button>
                        </div>
                        <HistoryList transactions={MOCK_HISTORY.slice(0, 3)} />
                      </div>

                      <SupportSection />
                    </div>
                  </div>

                  <button 
                    className="fixed bottom-28 right-6 z-50 w-12 h-12 bg-slate-900 text-white rounded-full shadow-lg shadow-slate-900/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-all ring-2 ring-white"
                    aria-label="1:1 채팅 문의"
                  >
                    <Headphones size={20} />
                  </button>
                </>
              )}

              {/* HISTORY TAB */}
              {activeTab === 'history' && (
                <div className="bg-white min-h-full rounded-t-[2.5rem] mt-4 px-6 py-8 shadow-top animate-fade-in pb-24">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-slate-100 rounded-full">
                      <History size={24} className="text-slate-900" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Activity</h2>
                      <p className="text-xs text-slate-500 font-inter">Last 30 days</p>
                    </div>
                  </div>
                  <HistoryList transactions={MOCK_HISTORY} />
                </div>
              )}

              {/* CHARGE TAB */}
              {activeTab === 'charge' && (
                <div className="bg-white min-h-full rounded-t-[2.5rem] mt-4 px-6 py-8 shadow-top animate-fade-in pb-32">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-3 bg-blue-50 rounded-full">
                      <CreditCard size={24} className="text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Top Up</h2>
                      <p className="text-xs text-slate-500 font-inter">Choose your tier</p>
                    </div>
                  </div>

                  <PlanSelector 
                    selectedTier={selectedPlan} 
                    onSelect={setSelectedPlan} 
                  />

                  <div className="fixed bottom-24 left-0 right-0 px-6 max-w-md mx-auto pointer-events-none">
                    <button
                      disabled={!selectedPlan}
                      className={`
                        pointer-events-auto w-full py-4 rounded-2xl font-bold text-lg shadow-2xl transition-all transform duration-300
                        ${selectedPlan 
                          ? `${PLANS[selectedPlan].color} text-white translate-y-0 opacity-100` 
                          : 'bg-slate-200 text-slate-400 translate-y-10 opacity-0'}
                      `}
                    >
                      {selectedPlan 
                        ? `${PLANS[selectedPlan].price.toLocaleString()}원 결제하기` 
                        : '등급을 선택해주세요'}
                    </button>
                  </div>
                </div>
              )}
            </main>

            <BottomNav />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
