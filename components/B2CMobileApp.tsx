import React, { useState, useMemo } from 'react';
import { 
  Home, History, Wallet, User, Bell, ChevronRight, Plus, 
  CreditCard, Send, Headphones, Sparkles, TrendingUp, Search, 
  MapPin, CheckCircle, HelpCircle, Navigation, DollarSign, X
} from 'lucide-react';
import { MOCK_USER, MOCK_HISTORY, PLANS } from '../constants';
import { MembershipCard } from './MembershipCard';
import { SupportSection } from './SupportSection';
import { TierType } from '../types';

interface B2CMobileAppProps {
  userBalance: number;
  setUserBalance: React.Dispatch<React.SetStateAction<number>>;
  transactions: typeof MOCK_HISTORY;
  setTransactions: React.Dispatch<React.SetStateAction<typeof MOCK_HISTORY>>;
}

export const B2CMobileApp: React.FC<B2CMobileAppProps> = ({ 
  userBalance, 
  setUserBalance, 
  transactions, 
  setTransactions 
}) => {
  const [activeTab, setActiveTab] = useState<'home' | 'map' | 'history' | 'charge'>('home');
  const [selectedPlan, setSelectedPlan] = useState<TierType | null>(null);
  
  // Checkout & Map Modal states
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'kakaopay' | 'tosspay'>('card');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [isCheckoutSuccess, setIsCheckoutSuccess] = useState<boolean>(false);
  
  // Selected receipt state
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);

  // Search filter for salons
  const [searchQuery, setSearchQuery] = useState<string>('');
  const mockSalons = [
    { id: 1, name: '헤어더뷰 발산역점', address: '서울 강서구 공항대로 269', distance: '120m', tel: '02-1234-5678', coord: { x: '45%', y: '35%' } },
    { id: 2, name: '헤어더뷰 우장산역점', address: '서울 강서구 강서로 262', distance: '1.2km', tel: '02-9876-5432', coord: { x: '65%', y: '60%' } },
    { id: 3, name: '헤어더뷰 가양역점', address: '서울 강서구 양천로 489', distance: '2.5km', tel: '02-5555-4444', coord: { x: '25%', y: '75%' } }
  ];

  const filteredSalons = mockSalons.filter(s => s.name.includes(searchQuery) || s.address.includes(searchQuery));

  // ROI stats calculation
  const currentMonth = '2024.05';
  const monthlyStats = useMemo(() => {
    return transactions
      .filter(t => t.date.startsWith(currentMonth) && t.type === 'usage' && t.savedAmount)
      .reduce((acc, curr) => ({
        totalSaved: acc.totalSaved + (curr.savedAmount || 0),
        originalTotal: acc.originalTotal + (curr.originalPrice || 0)
      }), { totalSaved: 0, originalTotal: 0 });
  }, [transactions]);

  // Group transactions by date for activity timeline
  const groupedTransactions = useMemo(() => {
    const groups: Record<string, typeof MOCK_HISTORY> = {};
    transactions.forEach(t => {
      if (!groups[t.date]) {
        groups[t.date] = [];
      }
      groups[t.date].push(t);
    });
    return groups;
  }, [transactions]);

  // Trigger Checkout top-up payment
  const handlePaymentSubmit = () => {
    if (paymentMethod === 'card' && cardNumber.length < 16) {
      alert('올바른 16자리 카드 번호를 입력하세요.');
      return;
    }

    if (!selectedPlan) return;
    const plan = PLANS[selectedPlan];
    
    // Simulate PG payment processing
    setTimeout(() => {
      setUserBalance(prev => prev + plan.price + Math.round(plan.price * plan.discount));
      
      const newTx = {
        id: Date.now(),
        type: 'charge' as const,
        amount: plan.price + Math.round(plan.price * plan.discount),
        date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
        desc: `${selectedPlan} 회원권 가입 충전 (${paymentMethod === 'card' ? '카드' : paymentMethod === 'kakaopay' ? '카카오페이' : '토스페이'})`,
        savedAmount: Math.round(plan.price * plan.discount),
        originalPrice: plan.price
      };
      
      setTransactions(prev => [newTx, ...prev]);
      setIsCheckoutSuccess(true);
    }, 1000);
  };

  // Reset top-up
  const closeCheckout = () => {
    setIsCheckoutOpen(false);
    setIsCheckoutSuccess(false);
    setSelectedPlan(null);
    setCardNumber('');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-sans flex justify-center w-full select-none pb-24">
      <div className="w-full max-w-md bg-white min-h-screen relative flex flex-col shadow-2xl border-x border-slate-100">
        
        {/* B2C Header */}
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md px-6 py-4 flex justify-between items-center border-b border-slate-150">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#0f172a] rounded-xl flex items-center justify-center text-white font-serif font-black text-xs italic">
              V
            </div>
            <h1 className="text-sm font-bold tracking-tight text-[#0f172a]">헤어더뷰 발산역점</h1>
          </div>
          
          <div className="flex gap-2">
            <button className="p-2 text-slate-400 hover:text-slate-900 transition-colors rounded-full" aria-label="알림">
              <Bell size={18} />
            </button>
            <button className="p-2 text-slate-400 hover:text-slate-900 transition-colors rounded-full" aria-label="내 정보">
              <User size={18} />
            </button>
          </div>
        </header>

        {/* --- MAIN PAGE TABS --- */}
        <main className="flex-1 flex flex-col relative px-4 pt-4">
          
          {/* TAB 1: Wallet Home */}
          {activeTab === 'home' && (
            <div className="space-y-6 animate-fade-in">
              {/* Membership Card with userBalance */}
              <MembershipCard user={{ ...MOCK_USER, balance: userBalance }} />

              {/* Savings ROI Insight Box */}
              {monthlyStats.totalSaved > 0 && (
                <div className="bg-gradient-to-br from-[#0f172a] to-[#1e293b] rounded-2xl p-4 text-white relative overflow-hidden shadow-lg border border-white/[0.06]">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl" />
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="flex items-center gap-1 text-amber-500 text-[10px] font-bold uppercase tracking-wider mb-1">
                        <Sparkles size={10} />
                        Monthly Benefit
                      </div>
                      <p className="text-slate-400 text-[11px]">이번 달 할인권으로 아낀 금액</p>
                      <div className="flex items-baseline gap-0.5 mt-1">
                        <span className="text-2xl font-bold font-inter text-white">{monthlyStats.totalSaved.toLocaleString()}</span>
                        <span className="text-xs font-semibold text-slate-400">원</span>
                      </div>
                    </div>
                    <div className="text-right bg-white/[0.06] border border-white/[0.08] p-2 rounded-xl">
                      <span className="text-[9px] text-slate-400 block mb-0.5">체감 할인율 (ROI)</span>
                      <span className="text-base font-bold text-amber-500 font-inter">
                        {Math.round((monthlyStats.totalSaved / monthlyStats.originalTotal) * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Actions Grid */}
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setActiveTab('charge')}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-slate-100 active:scale-[0.98] transition-all group"
                >
                  <span className="text-sm font-bold text-slate-700">충전하기</span>
                  <div className="w-8 h-8 rounded-xl bg-[#0f172a] text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                    <Plus size={16} strokeWidth={2.5} />
                  </div>
                </button>
                <button 
                  onClick={() => {
                    alert('선결제 쿠폰 양도 공유 링크가 카카오톡 전송 대기열로 준비되었습니다. (24시간 동안 유효)');
                  }}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-slate-100 active:scale-[0.98] transition-all group"
                >
                  <span className="text-sm font-bold text-slate-700">양도하기</span>
                  <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                    <Send size={13} className="ml-0.5" />
                  </div>
                </button>
              </div>

              {/* Recent Transactions Preview */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-[#0f172a]">최근 이용 기록</h3>
                  <button 
                    onClick={() => setActiveTab('history')}
                    className="text-xs font-semibold text-slate-500 hover:text-[#0f172a] transition-colors"
                  >
                    전체보기
                  </button>
                </div>

                <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-2 space-y-2">
                  {transactions.slice(0, 3).map(t => (
                    <div 
                      key={t.id}
                      onClick={() => setSelectedReceipt(t)}
                      className="p-3 bg-white hover:bg-slate-50 rounded-xl flex justify-between items-center cursor-pointer transition-colors border border-slate-100"
                    >
                      <div>
                        <span className="text-[10px] text-slate-400 block font-mono">{t.date}</span>
                        <span className="text-xs font-semibold text-slate-800">{t.desc}</span>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-bold font-inter ${
                          t.type === 'charge' ? 'text-emerald-600' : 'text-slate-800'
                        }`}>
                          {t.type === 'charge' ? '+' : '-'}{t.amount.toLocaleString()}원
                        </span>
                        {t.savedAmount && (
                          <span className="text-[9px] text-amber-600 block">혜택 +{t.savedAmount.toLocaleString()}원</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <SupportSection />
            </div>
          )}

          {/* TAB 2: Map Search (Salon list and styled map layout) */}
          {activeTab === 'map' && (
            <div className="space-y-4 animate-fade-in flex-1 flex flex-col">
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input 
                  type="text"
                  placeholder="매장 이름 또는 지하철역 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-100 border border-slate-200/60 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-[#0f172a]"
                />
              </div>

              {/* Styled Interactive Mock Map */}
              <div className="w-full h-48 bg-sky-100 rounded-2xl border border-slate-200 overflow-hidden relative shadow-inner">
                {/* Visual Roads and River mock */}
                <div className="absolute inset-x-0 top-1/2 h-4 bg-white -translate-y-1/2" />
                <div className="absolute left-1/3 inset-y-0 w-4 bg-white" />
                <div className="absolute right-10 top-10 w-24 h-24 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[10px] text-emerald-700">공원</div>
                
                {/* Salon Markers */}
                {filteredSalons.map(s => (
                  <button 
                    key={s.id}
                    onClick={() => alert(`매장 정보: ${s.name}\n전화: ${s.tel}\n주소: ${s.address}`)}
                    className="absolute p-1 bg-[#0f172a] hover:bg-amber-600 text-white rounded-xl shadow-lg border border-white flex items-center gap-1 transform -translate-x-1/2 -translate-y-1/2 transition-colors active:scale-95 duration-200"
                    style={{ left: s.coord.x, top: s.coord.y }}
                  >
                    <MapPin size={12} className="text-amber-500" />
                    <span className="text-[8px] font-bold pr-1">{s.name.replace('헤어더뷰 ', '')}</span>
                  </button>
                ))}

                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#0f172a]/80 text-white text-[8px] font-mono">가상 GPS 연동</span>
              </div>

              {/* Salon Cards */}
              <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar pb-6">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">가까운 헤어더뷰 매장 ({filteredSalons.length})</h3>
                {filteredSalons.map(salon => (
                  <div key={salon.id} className="bg-white border border-slate-150 rounded-2xl p-4 hover:border-slate-300 transition-colors flex justify-between items-center shadow-sm">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1">
                        <MapPin size={13} className="text-amber-600" />
                        {salon.name}
                        <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded">{salon.distance}</span>
                      </h4>
                      <p className="text-[10px] text-slate-500 leading-normal">{salon.address}</p>
                      <p className="text-[9px] text-[#0f172a] font-mono font-semibold">{salon.tel}</p>
                    </div>
                    <button 
                      onClick={() => {
                        alert(`헤어더뷰 발산역점으로 기본 지점이 세팅되었습니다.`);
                      }}
                      className="p-2 bg-slate-100 hover:bg-[#0f172a] hover:text-white rounded-xl transition-all active:scale-95"
                      title="지점 세팅"
                    >
                      <Navigation size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Activity Timeline (Date Grouped) */}
          {activeTab === 'history' && (
            <div className="space-y-6 animate-fade-in flex-1 overflow-y-auto no-scrollbar pb-8">
              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <History size={20} className="text-[#0f172a]" />
                <div>
                  <h2 className="text-sm font-bold text-[#0f172a]">이용 및 정산 내역</h2>
                  <p className="text-[9px] text-slate-500 font-mono">timeline: 30 days max</p>
                </div>
              </div>

              {/* Grouped Lists */}
              {Object.keys(groupedTransactions).map(date => (
                <div key={date} className="space-y-2">
                  <span className="text-[10.5px] font-bold text-slate-400 block border-l-2 border-amber-600 pl-2 ml-1">{date}</span>
                  <div className="space-y-2">
                    {groupedTransactions[date].map(t => (
                      <div 
                        key={t.id}
                        onClick={() => setSelectedReceipt(t)}
                        className="bg-white border border-slate-100 hover:border-slate-200 shadow-sm rounded-xl p-3 flex justify-between items-center cursor-pointer transition-all"
                      >
                        <div>
                          <span className="text-[10.5px] font-bold text-slate-800 block leading-tight">{t.desc}</span>
                          <span className="text-[9px] text-slate-500 mt-0.5 block">정가 결제금: {t.originalPrice?.toLocaleString() || t.amount.toLocaleString()}원</span>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs font-bold font-inter ${
                            t.type === 'charge' ? 'text-emerald-600' : 'text-slate-800'
                          }`}>
                            {t.type === 'charge' ? '+' : '-'}{t.amount.toLocaleString()}원
                          </span>
                          {t.savedAmount && (
                            <span className="text-[8.5px] text-amber-600 font-semibold block">절약 혜택 +{t.savedAmount.toLocaleString()}원</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: Top Up Tier Selector Screen */}
          {activeTab === 'charge' && (
            <div className="space-y-6 animate-fade-in flex-1 flex flex-col pb-8">
              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <CreditCard size={20} className="text-[#0f172a]" />
                <div>
                  <h2 className="text-sm font-bold text-[#0f172a]">멤버십 선결제 충전</h2>
                  <p className="text-[9px] text-slate-500 font-mono">Select your premium tier package</p>
                </div>
              </div>

              {/* Tiers List */}
              <div className="space-y-4">
                {(Object.keys(PLANS) as TierType[]).map((tierKey) => {
                  const plan = PLANS[tierKey];
                  const isSelected = selectedPlan === tierKey;
                  return (
                    <button
                      key={tierKey}
                      onClick={() => setSelectedPlan(tierKey)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 relative overflow-hidden flex justify-between items-center ${
                        isSelected 
                          ? 'border-[#0f172a] bg-[#0f172a] text-white shadow-xl translate-y-[-2px]' 
                          : 'border-slate-200 bg-white hover:border-slate-300 text-[#0f172a]'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                          isSelected ? 'bg-white/10 text-amber-400' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {tierKey} Tier
                        </span>
                        <h4 className="text-base font-bold tracking-tight">{plan.price.toLocaleString()}원 충전</h4>
                        <p className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                          보너스 적립 혜택 +{Math.round(plan.price * plan.discount).toLocaleString()}원
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold block">{Math.round(plan.discount * 100)}% 적립</span>
                        <span className={`text-[9px] block mt-0.5 font-mono ${isSelected ? 'text-amber-400' : 'text-amber-600'}`}>
                          실제 적립금 {Math.round(plan.price * (1 + plan.discount)).toLocaleString()}원
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Pay trigger button */}
              <div className="mt-auto">
                <button
                  disabled={!selectedPlan}
                  onClick={() => setIsCheckoutOpen(true)}
                  className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-lg transition-all ${
                    selectedPlan 
                      ? 'bg-[#0f172a] hover:bg-slate-900 text-white active:scale-95' 
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {selectedPlan 
                    ? `${PLANS[selectedPlan].price.toLocaleString()}원 결제하기 (Toss Checkout)` 
                    : '결제하실 등급을 선택하세요'}
                </button>
              </div>
            </div>
          )}

        </main>

        {/* --- BOTTOM MOBILE TABS NAV --- */}
        <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 pb-safe pt-2 z-40 px-4 h-[72px]">
          <ul className="flex justify-between items-center h-full">
            {[
              { id: 'home', icon: Home, label: 'Wallet' },
              { id: 'map', icon: MapPin, label: 'Search' },
              { id: 'history', icon: History, label: 'Activity' },
              { id: 'charge', icon: Wallet, label: 'Top Up' }
            ].map((item) => (
              <li key={item.id} className="flex-1">
                <button
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex flex-col items-center justify-center p-1 rounded-xl transition-all ${
                    activeTab === item.id 
                      ? 'text-[#0f172a] font-bold scale-105' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <item.icon size={20} strokeWidth={activeTab === item.id ? 2.5 : 2} />
                  <span className="text-[9px] font-medium mt-1 font-inter">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* ============================================================== */}
        {/* ================= MODAL: B2C PAYMENT CHECKOUT ================= */}
        {/* ============================================================== */}
        {isCheckoutOpen && (
          <div className="absolute inset-0 z-50 bg-black/70 flex items-end animate-fade-in">
            <div className="w-full bg-white rounded-t-3xl p-6 space-y-4 shadow-2xl animate-slide-up pb-10">
              
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard size={15} className="text-amber-600" />
                  토스페이먼츠 간편결제 모듈 (Toss)
                </h3>
                <button onClick={closeCheckout} className="p-1 text-slate-400 hover:text-slate-900 rounded-full">
                  <X size={18} />
                </button>
              </div>

              {!isCheckoutSuccess ? (
                <>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-[9px] text-slate-400 block font-semibold uppercase">결제 상품 상세</span>
                    <div className="flex justify-between items-center text-xs mt-1">
                      <span className="font-bold text-[#0f172a]">{selectedPlan} 멤버십 선결제 충전</span>
                      <span className="font-mono font-bold text-slate-800">
                        ₩{selectedPlan ? PLANS[selectedPlan].price.toLocaleString() : 0}
                      </span>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-slate-500 uppercase font-bold block">결제 수단</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'card', label: '신용카드' },
                        { key: 'kakaopay', label: '카카오페이' },
                        { key: 'tosspay', label: '토스페이' }
                      ].map(m => (
                        <button
                          key={m.key}
                          onClick={() => setPaymentMethod(m.key as any)}
                          className={`py-2 text-[10px] rounded-xl font-bold transition-all ${
                            paymentMethod === m.key 
                              ? 'bg-[#0f172a] text-white border border-[#0f172a]' 
                              : 'bg-slate-100 text-slate-500 border border-slate-200/40 hover:text-[#0f172a]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Card Number Input (if card selected) */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-500 uppercase font-bold block">카드 번호 입력</span>
                      <input 
                        type="number"
                        placeholder="16자리 카드 번호 입력 (- 생략)"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#0f172a] font-mono font-bold text-slate-800"
                      />
                    </div>
                  )}

                  {/* Submit checkout */}
                  <button 
                    onClick={handlePaymentSubmit}
                    className="w-full py-3 bg-[#0f172a] text-white hover:bg-slate-900 active:scale-95 transition-all text-xs font-bold rounded-xl flex items-center justify-center gap-1 shadow-lg"
                  >
                    결제 승인 요청
                  </button>
                </>
              ) : (
                // Payment Success screen
                <div className="text-center py-6 space-y-4">
                  <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto border border-emerald-100 shadow-lg shadow-emerald-500/10">
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">결제 및 충전이 완료되었습니다!</h4>
                    <p className="text-[10px] text-slate-500 leading-normal mt-1">
                      충전 즉시 보너스 적립금액이 유기적으로 합산되어 지갑에 적재되었습니다.
                    </p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1 font-mono max-w-xs mx-auto border border-slate-100 text-left">
                    <div className="flex justify-between">
                      <span className="text-slate-400">충전 원금:</span>
                      <span>{selectedPlan ? PLANS[selectedPlan].price.toLocaleString() : 0}원</span>
                    </div>
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>보너스 추가 적립:</span>
                      <span>+{selectedPlan ? Math.round(PLANS[selectedPlan].price * PLANS[selectedPlan].discount).toLocaleString() : 0}원</span>
                    </div>
                    <div className="h-px bg-slate-200 my-1" />
                    <div className="flex justify-between text-[#0f172a] font-bold">
                      <span>지갑 총 누적 충전액:</span>
                      <span>{selectedPlan ? Math.round(PLANS[selectedPlan].price * (1 + PLANS[selectedPlan].discount)).toLocaleString() : 0}원</span>
                    </div>
                  </div>
                  <button 
                    onClick={closeCheckout}
                    className="px-6 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
                  >
                    내 지갑 화면으로 돌아가기
                  </button>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* ================= MODAL: B2C DIGITAL RECEIPT ================= */}
        {/* ============================================================== */}
        {selectedReceipt && (
          <div className="absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-6 animate-fade-in">
            <div className="w-full max-w-sm bg-white rounded-2xl p-5 space-y-4 shadow-2xl relative">
              <button 
                onClick={() => setSelectedReceipt(null)}
                className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-900 rounded-full"
              >
                <X size={16} />
              </button>
              
              <div className="text-center pb-2 border-b border-dashed border-slate-200">
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block">Digital Receipt</span>
                <h4 className="text-sm font-bold text-slate-800 mt-1">전자 보관용 영수증</h4>
                <p className="text-[9px] text-slate-400 font-mono mt-0.5">No. {selectedReceipt.id}</p>
              </div>

              {/* Receipt details */}
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>발행 매장:</span>
                  <span>헤어더뷰 발산역점</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>이용 일시:</span>
                  <span>{selectedReceipt.date}</span>
                </div>
                <div className="h-px bg-slate-100 my-1" />
                <div className="flex justify-between font-bold text-slate-800">
                  <span>시술/충전명:</span>
                  <span className="text-right">{selectedReceipt.desc}</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>공급 가액 (Net):</span>
                  <span>{Math.round(selectedReceipt.originalPrice ? selectedReceipt.originalPrice / 1.1 : selectedReceipt.amount / 1.1).toLocaleString()}원</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>부가세 (VAT 10%):</span>
                  <span>{Math.round(selectedReceipt.originalPrice ? selectedReceipt.originalPrice - (selectedReceipt.originalPrice / 1.1) : selectedReceipt.amount - (selectedReceipt.amount / 1.1)).toLocaleString()}원</span>
                </div>
                <div className="h-px bg-slate-100 my-1" />
                {selectedReceipt.originalPrice && (
                  <div className="flex justify-between text-amber-600 font-bold text-[11px]">
                    <span>회원 정액권 할인 감면:</span>
                    <span>-{selectedReceipt.savedAmount?.toLocaleString()}원</span>
                  </div>
                )}
                <div className="flex justify-between text-[#0f172a] font-bold text-sm pt-1">
                  <span>최종 지갑 차감액:</span>
                  <span>{selectedReceipt.amount.toLocaleString()}원</span>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[9px] text-slate-500 leading-relaxed text-center">
                ※ 본 영수증은 소득공제 세무 증빙용이 아니며, 지갑 잔액 차감 상세 확인을 위한 용도입니다. 세무 처리는 매장 카운터 POS 영수증을 참고하세요.
              </div>

              <button 
                onClick={() => {
                  alert('영수증 이미지 PDF 다운로드가 예약되었습니다.');
                  setSelectedReceipt(null);
                }}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
              >
                PDF 다운로드
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
