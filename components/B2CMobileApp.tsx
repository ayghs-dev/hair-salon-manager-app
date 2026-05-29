import React, { useState, useMemo, useEffect } from 'react';
import { 
  Home, History, Wallet, User, Bell, ChevronRight, Plus, 
  CreditCard, Send, Headphones, Sparkles, TrendingUp, Search, 
  MapPin, CheckCircle, HelpCircle, Navigation, DollarSign, X, CheckCircle2,
  Menu, Droplet, Scissors, Sparkle, Eye, Layout, ShieldAlert
} from 'lucide-react';
import { MOCK_USER, MOCK_HISTORY, PLANS } from '../constants';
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

  // Barcode OTP Modal state
  const [isBarcodeOpen, setIsBarcodeOpen] = useState<boolean>(false);
  const [barcodeTime, setBarcodeTime] = useState<number>(60);
  const [otpCode, setOtpCode] = useState<string>('8274 9104 2201');

  // Support Chat Drawer State
  const [isSupportOpen, setIsSupportOpen] = useState<boolean>(false);
  const [supportMessage, setSupportMessage] = useState<string>('');
  const [supportChat, setSupportChat] = useState<Array<{ sender: 'user' | 'agent'; text: string; time: string }>>([
    { sender: 'agent', text: '안녕하세요! 헤어더뷰 발산역점 모바일 헬프센터입니다. 선결제 멤버십 충전/양도 또는 시술 차감 내역에 관해 무엇이든 물어보세요.', time: '오후 5:30' }
  ]);

  // Search filter for salons
  const [searchQuery, setSearchQuery] = useState<string>('');
  const mockSalons = [
    { id: 1, name: '헤어더뷰 발산역점', address: '서울 강서구 공항대로 269', distance: '120m', tel: '02-1234-5678', coord: { x: '45%', y: '35%' } },
    { id: 2, name: '헤어더뷰 우장산역점', address: '서울 강서구 강서로 262', distance: '1.2km', tel: '02-9876-5432', coord: { x: '65%', y: '60%' } },
    { id: 3, name: '헤어더뷰 가양역점', address: '서울 강서구 양천로 489', distance: '2.5km', tel: '02-5555-4444', coord: { x: '25%', y: '75%' } }
  ];

  const filteredSalons = mockSalons.filter(s => s.name.includes(searchQuery) || s.address.includes(searchQuery));

  // ROI stats calculation for current month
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

  // Barcode countdown timer logic
  useEffect(() => {
    if (!isBarcodeOpen) return;
    setBarcodeTime(60);
    const interval = setInterval(() => {
      setBarcodeTime(prev => {
        if (prev <= 1) {
          const generateOtp = () => {
            const p1 = Math.floor(1000 + Math.random() * 9000);
            const p2 = Math.floor(1000 + Math.random() * 9000);
            const p3 = Math.floor(1000 + Math.random() * 9000);
            return `${p1} ${p2} ${p3}`;
          };
          setOtpCode(generateOtp());
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isBarcodeOpen]);

  // Generate new OTP whenever modal is opened
  useEffect(() => {
    if (isBarcodeOpen) {
      const generateOtp = () => {
        const p1 = Math.floor(1000 + Math.random() * 9000);
        const p2 = Math.floor(1000 + Math.random() * 9000);
        const p3 = Math.floor(1000 + Math.random() * 9000);
        return `${p1} ${p2} ${p3}`;
      };
      setOtpCode(generateOtp());
    }
  }, [isBarcodeOpen]);

  // Trigger Checkout top-up payment
  const handlePaymentSubmit = () => {
    if (paymentMethod === 'card' && cardNumber.length < 16) {
      alert('올바른 16자리 카드 번호를 입력하세요.');
      return;
    }

    if (!selectedPlan) return;
    const plan = PLANS[selectedPlan];
    const discountFactor = plan.discountRate / 100;
    const bonusCredit = Math.round(plan.price * discountFactor);
    const totalAdded = plan.price + bonusCredit;
    
    // Simulate PG payment processing
    setTimeout(() => {
      setUserBalance(prev => prev + totalAdded);
      
      const newTx = {
        id: 't_' + Date.now(),
        type: 'charge' as const,
        amount: totalAdded,
        balanceAfter: userBalance + totalAdded,
        date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
        description: `${selectedPlan} 회원권 가입 충전 (${paymentMethod === 'card' ? '카드' : paymentMethod === 'kakaopay' ? '카카오페이' : '토스페이'})`,
        savedAmount: bonusCredit,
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

  // Send message in support panel
  const sendSupportMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    
    const userMsg = {
      sender: 'user' as const,
      text: supportMessage,
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };
    
    setSupportChat(prev => [...prev, userMsg]);
    setSupportMessage('');

    // Simulate Agent Auto Response
    setTimeout(() => {
      const agentMsg = {
        sender: 'agent' as const,
        text: '문의사항이 가상 개발 센터 대기열에 안착되었습니다. 담당 디자이너 배정 및 수동 장부 차감 승인 문의는 카운터 POS 단말기에서 즉시 동기화가 가능합니다.',
        time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      };
      setSupportChat(prev => [...prev, agentMsg]);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] font-sans flex justify-center w-full select-none pb-32">
      <div className="w-full max-w-md bg-[#f7f9fb] min-h-screen relative flex flex-col shadow-2xl border-x border-[#e0e3e5] overflow-x-hidden">
        
        {/* ============================================================== */}
        {/* ======================= TOP APP BAR ========================== */}
        {/* ============================================================== */}
        <header className="sticky top-0 bg-[#f7f9fb]/90 backdrop-blur-md text-[#000000] flex justify-between items-center w-full px-4 h-16 z-40 border-b border-[#eceef0]">
          <button 
            onClick={() => alert('메뉴 바는 현재 Vibe Multi-Tenant System에서 고정 제공됩니다.')}
            className="w-10 h-10 flex items-center justify-center text-[#76777d] hover:bg-[#eceef0] transition-colors rounded-full opacity-80 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <Menu size={20} />
          </button>
          <div className="text-sm font-bold text-[#191c1e]">
            헤어더뷰 발산역점
          </div>
          <button 
            onClick={() => alert('모바일 실시간 잔액 알림톡이 카카오 푸시 서버와 100% 동기화되어 작동 중입니다.')}
            className="w-10 h-10 flex items-center justify-center text-[#76777d] hover:bg-[#eceef0] transition-colors rounded-full hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <Bell size={20} />
          </button>
        </header>

        {/* --- MAIN PAGE TABS --- */}
        <main className="flex-1 flex flex-col relative px-4 pt-4 pb-6">
          
          {/* TAB 1: Wallet Home */}
          {activeTab === 'home' && (
            <div className="space-y-6 animate-slide-up-fade">
              
              {/* Membership Card (Hero) */}
              <section className="relative bg-[#131b2e] rounded-[28px] p-6 shadow-lg overflow-hidden text-white hover:shadow-xl transition-shadow duration-300">
                {/* Decorative gradient orb */}
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#fe932c]/20 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold px-3 py-1 bg-white/10 rounded-full uppercase tracking-wider text-amber-400">VIP MEMBER</span>
                    <Sparkles size={18} className="text-amber-400 opacity-80" />
                  </div>
                  <div>
                    <p className="text-xs opacity-70 mb-1">사용 가능 잔액</p>
                    <h2 className="text-3xl font-extrabold tracking-tight font-inter">
                      {userBalance.toLocaleString()} <span className="text-sm font-normal opacity-80">KRW</span>
                    </h2>
                  </div>
                  <button 
                    onClick={() => setIsBarcodeOpen(true)}
                    className="mt-2 flex items-center gap-2 text-white/80 text-xs font-bold bg-white/10 hover:bg-white/15 px-4 py-2 rounded-xl active:scale-[0.98] transition-all w-fit border border-white/5"
                  >
                    <span>바코드 결제 OTP</span>
                    <Eye size={14} className="text-amber-400" />
                  </button>
                </div>
              </section>

              {/* Monthly Benefit Widget (Bento Layout) */}
              {monthlyStats.totalSaved > 0 ? (
                <div className="bg-[#eceef0] rounded-2xl p-4 shadow-sm border border-[#e0e3e5] flex flex-col justify-between hover:shadow-md transition-all duration-300 cursor-default relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-sm font-bold text-[#191c1e]">이번 달 총 혜택</h3>
                    <TrendingUp size={16} className="text-[#904d00]" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#fe932c] font-inter">
                      {monthlyStats.totalSaved.toLocaleString()} 원
                    </p>
                    <div className="inline-flex items-center gap-1 bg-[#e6e8ea] px-2 py-1 rounded-md text-[11px] font-semibold text-[#45464d] mt-2">
                      <TrendingUp size={10} className="text-[#904d00]" />
                      <span>체감 할인율 {Math.round((monthlyStats.totalSaved / (monthlyStats.originalTotal || 1)) * 100)}% 절감</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#eceef0] rounded-2xl p-4 text-center border border-[#e0e3e5] text-xs text-[#76777d]">
                  이번 달 시술 차감 내역이 없습니다. 시술 후 정액권 혜택이 적용됩니다.
                </div>
              )}

              {/* Quick Actions (Charge & Transfer) */}
              <div className="flex gap-4">
                <button 
                  onClick={() => setActiveTab('charge')}
                  className="flex-1 bg-[#000000] text-white rounded-2xl p-4 flex flex-col items-center justify-center gap-2 shadow-md hover:opacity-90 active:scale-95 transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-1">
                    <Plus size={18} className="text-amber-400" />
                  </div>
                  <span className="text-xs font-bold">멤버십 충전</span>
                </button>
                <button 
                  onClick={() => {
                    alert('선결제 멤버십 권한 지인 양도 링크가 임시 발급되었습니다. 카카오톡 공유 메시지가 대기 중입니다.');
                  }}
                  className="flex-1 bg-[#eceef0] text-[#191c1e] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 border border-[#e0e3e5] shadow-sm hover:bg-[#e0e3e5] active:scale-95 transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mb-1 shadow-sm">
                    <Send size={15} className="text-[#76777d] ml-0.5" />
                  </div>
                  <span className="text-xs font-bold text-[#191c1e]">지인 양도</span>
                </button>
              </div>

              {/* Recent Activity Preview */}
              <section className="bg-white rounded-2xl p-4 shadow-sm border border-[#e0e3e5]/60 hover:shadow-md transition-shadow duration-300">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-xs font-bold text-[#191c1e] uppercase tracking-wider">최근 이용 기록</h3>
                  <button 
                    onClick={() => setActiveTab('history')}
                    className="text-[11px] font-semibold text-[#76777d] hover:text-[#000000] flex items-center gap-0.5 transition-colors"
                  >
                    <span>전체보기</span>
                    <ChevronRight size={12} />
                  </button>
                </div>
                
                <div className="flex flex-col divide-y divide-[#eceef0]/60">
                  {transactions.slice(0, 3).map(t => (
                    <div 
                      key={t.id}
                      onClick={() => setSelectedReceipt(t)}
                      className="flex items-center justify-between py-3 cursor-pointer hover:bg-[#eceef0]/30 px-1 rounded-lg transition-colors duration-150 active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#eceef0] flex items-center justify-center text-[#45464d]">
                          {t.type === 'charge' ? (
                            <Wallet size={15} className="text-emerald-600" />
                          ) : t.description.includes('컷') ? (
                            <Scissors size={15} />
                          ) : (
                            <Droplet size={15} />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#191c1e]">{t.description}</p>
                          <p className="text-[10px] text-[#76777d] font-mono">{t.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-bold font-inter ${
                          t.type === 'charge' ? 'text-emerald-600' : 'text-[#191c1e]'
                        }`}>
                          {t.type === 'charge' ? '+' : '-'}{Math.abs(t.amount).toLocaleString()}원
                        </span>
                        {t.savedAmount ? (
                          <span className="text-[9px] text-[#904d00] block">혜택 +{t.savedAmount.toLocaleString()}원</span>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

            </div>
          )}

          {/* TAB 2: Map Search (Salon list and styled map layout) */}
          {activeTab === 'map' && (
            <div className="space-y-4 animate-slide-up-fade flex-1 flex flex-col">
              <div className="relative">
                <Search size={14} className="absolute left-3.5 top-3 text-[#76777d]" />
                <input 
                  type="text"
                  placeholder="지하철역 또는 지점명 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#eceef0] border border-[#e0e3e5] rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-[#000000] text-[#191c1e]"
                />
              </div>

              {/* Styled Interactive Mock Map */}
              <div className="w-full h-44 bg-sky-50 rounded-2xl border border-[#e0e3e5] overflow-hidden relative shadow-inner shrink-0">
                {/* Visual Roads and River mock */}
                <div className="absolute inset-x-0 top-1/2 h-4 bg-white -translate-y-1/2" />
                <div className="absolute left-1/3 inset-y-0 w-4 bg-white" />
                <div className="absolute right-10 top-10 w-24 h-24 rounded-full bg-emerald-50/50 border border-emerald-100/50 flex items-center justify-center text-[9px] text-emerald-700 font-bold">공원</div>
                
                {/* Salon Markers */}
                {filteredSalons.map(s => (
                  <button 
                    key={s.id}
                    onClick={() => alert(`매장 정보: ${s.name}\n전화: ${s.tel}\n주소: ${s.address}`)}
                    className="absolute p-1 bg-[#000000] hover:bg-[#fe932c] text-white rounded-xl shadow-lg border border-white flex items-center gap-1 transform -translate-x-1/2 -translate-y-1/2 transition-colors active:scale-95 duration-200"
                    style={{ left: s.coord.x, top: s.coord.y }}
                  >
                    <MapPin size={10} className="text-[#fe932c]" />
                    <span className="text-[8px] font-bold pr-1">{s.name.replace('헤어더뷰 ', '')}</span>
                  </button>
                ))}

                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#000000]/70 text-white text-[8px] font-mono">가상 GPS 보정</span>
              </div>

              {/* Salon Cards */}
              <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                <h3 className="text-[10px] font-bold text-[#76777d] uppercase tracking-wider">가까운 헤어더뷰 매장 ({filteredSalons.length})</h3>
                
                {filteredSalons.map(salon => (
                  <div key={salon.id} className="bg-white border border-[#e0e3e5]/60 rounded-2xl p-4 hover:border-[#76777d] transition-colors flex justify-between items-center shadow-sm">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-[#191c1e] flex items-center gap-1">
                        <MapPin size={12} className="text-[#904d00]" />
                        {salon.name}
                        <span className="text-[9px] bg-[#eceef0] text-[#45464d] px-1.5 py-0.2 rounded font-normal font-mono">{salon.distance}</span>
                      </h4>
                      <p className="text-[10px] text-[#76777d] leading-normal">{salon.address}</p>
                      <p className="text-[10px] text-[#000000] font-mono font-semibold">{salon.tel}</p>
                    </div>
                    <button 
                      onClick={() => {
                        alert(`기본 이용 매장이 [${salon.name}]으로 설정되었습니다.`);
                      }}
                      className="p-2.5 bg-[#eceef0] hover:bg-[#000000] hover:text-white rounded-xl transition-all active:scale-95"
                      title="이용 매장 등록"
                    >
                      <Navigation size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Usage History (Timeline View) */}
          {activeTab === 'history' && (
            <div className="space-y-6 animate-slide-up-fade flex-1 overflow-y-auto pr-1">
              
              {/* Summary widget */}
              <section className="bg-[#131b2e] rounded-2xl p-5 shadow-md flex flex-col gap-2 relative overflow-hidden text-white">
                <div className="absolute -right-12 -top-12 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                <div className="flex flex-col gap-1 z-10">
                  <span className="text-xs opacity-75">이번 달 총 사용액</span>
                  <span className="text-2xl font-bold font-inter text-white">
                    {transactions
                      .filter(t => t.date.startsWith(currentMonth) && t.type === 'usage')
                      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
                      .toLocaleString()}원
                  </span>
                </div>
                <div className="h-[1px] w-full bg-white/10 my-1 z-10" />
                <div className="flex justify-between items-center z-10 text-xs">
                  <span className="opacity-75">총 할인 절약액</span>
                  <span className="font-bold text-[#ffdcc3] flex items-center gap-0.5">
                    <TrendingUp size={12} className="text-amber-400" />
                    +{transactions
                      .filter(t => t.date.startsWith(currentMonth) && t.type === 'usage')
                      .reduce((sum, t) => sum + (t.savedAmount || 0), 0)
                      .toLocaleString()}원
                  </span>
                </div>
              </section>

              {/* Grouped Transaction List */}
              <section className="space-y-5">
                {Object.keys(groupedTransactions).map(date => (
                  <div key={date} className="space-y-2">
                    <h3 className="text-[11px] font-bold text-[#76777d] pl-2 border-l-2 border-[#904d00]">{date}</h3>
                    <div className="bg-white rounded-xl shadow-sm border border-[#e0e3e5]/60 flex flex-col overflow-hidden">
                      {groupedTransactions[date].map((t, idx, arr) => (
                        <div key={t.id}>
                          <div 
                            onClick={() => setSelectedReceipt(t)}
                            className="p-4 flex items-center justify-between gap-4 hover:bg-[#eceef0]/30 transition-colors cursor-pointer active:scale-[0.99]"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-[#eceef0] flex items-center justify-center text-[#45464d]">
                                {t.type === 'charge' ? (
                                  <Wallet size={16} className="text-emerald-600" />
                                ) : t.description.includes('컷') ? (
                                  <Scissors size={16} />
                                ) : (
                                  <Droplet size={16} />
                                )}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-[#191c1e]">{t.description}</span>
                                <span className="text-[10px] text-[#76777d]">
                                  {t.type === 'charge' ? '충전 처리 완료' : '차감 정산 완료'}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <span className={`text-xs font-bold font-inter ${
                                t.type === 'charge' ? 'text-emerald-600' : 'text-[#191c1e]'
                              }`}>
                                {t.type === 'charge' ? '+' : '-'}{Math.abs(t.amount).toLocaleString()}원
                              </span>
                              {t.savedAmount ? (
                                <span className="bg-[#ffdcc3] text-[#6e3900] text-[9px] font-bold px-1.5 py-0.5 rounded">
                                  -{t.savedAmount.toLocaleString()}원 할인
                                </span>
                              ) : null}
                            </div>
                          </div>
                          {idx < arr.length - 1 && <div className="h-[1px] w-[calc(100%-2rem)] mx-auto bg-[#eceef0]" />}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </section>

            </div>
          )}

          {/* TAB 4: Top Up Tier Selector Screen */}
          {activeTab === 'charge' && (
            <div className="space-y-6 animate-slide-up-fade flex-1 flex flex-col pb-20">
              <div className="space-y-2">
                <h2 className="text-xl font-bold tracking-tight text-[#191c1e] leading-snug">
                  어떤 등급 멤버십으로<br />충전할까요?
                </h2>
                <p className="text-xs text-[#76777d]">
                  등급이 높을수록 추가 보너스 적립금 비율이 증가합니다.
                </p>
              </div>

              {/* Tiers List */}
              <div className="space-y-4">
                {(Object.keys(PLANS) as TierType[])
                  .filter(k => k !== TierType.BASIC)
                  .map((tierKey) => {
                    const plan = PLANS[tierKey];
                    const isSelected = selectedPlan === tierKey;
                    const bonusCredit = Math.round(plan.price * (plan.discountRate / 100));
                    const totalCredit = plan.price + bonusCredit;
                    
                    return (
                      <button
                        key={tierKey}
                        onClick={() => setSelectedPlan(tierKey)}
                        type="button"
                        className={`tier-card w-full text-left relative p-5 rounded-2xl border transition-all duration-300 ease-out transform origin-center overflow-hidden ${
                          isSelected 
                            ? 'border-[#000000] bg-[#eceef0] scale-[1.02] shadow-md z-10' 
                            : 'border-[#e0e3e5] bg-white hover:border-[#76777d]'
                        }`}
                        style={{
                          boxShadow: isSelected 
                            ? 'inset 0 0 0 1px #000000, 0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                            : 'none'
                        }}
                      >
                        {/* Best Value Badge for VIP/BLACK */}
                        {tierKey === TierType.BLACK && (
                          <div className="absolute top-0 right-0 bg-[#904d00] text-white text-[9px] font-bold px-3 py-1 rounded-bl-lg tracking-wider">
                            BEST VALUE
                          </div>
                        )}

                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              tierKey === TierType.BLACK 
                                ? 'bg-[#dae2fd] text-[#131b2e]' 
                                : tierKey === TierType.PURPLE 
                                ? 'bg-[#ffdcc3] text-[#6e3900]' 
                                : 'bg-[#eceef0] text-[#45464d]'
                            }`}>
                              {tierKey}
                            </span>
                            <h3 className="text-base font-bold text-[#191c1e] mt-1.5">{plan.price.toLocaleString()}원</h3>
                          </div>
                          
                          {isSelected && (
                            <CheckCircle2 size={18} className="text-[#000000] fill-[#000000] stroke-white mt-1" />
                          )}
                        </div>

                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between text-xs text-[#76777d]">
                            <span>추가 보너스 적립 ({plan.discountRate}%)</span>
                            <span className="text-[#904d00] font-bold">+{bonusCredit.toLocaleString()}원</span>
                          </div>
                          <div className="w-full h-px bg-[#e0e3e5] opacity-50 my-1"></div>
                          <div className="flex justify-between text-xs font-bold text-[#191c1e]">
                            <span>지갑 실제 누적액</span>
                            <span className="text-[#000000]">{totalCredit.toLocaleString()}원</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
              </div>

              {/* Pay trigger action area */}
              <div className="absolute bottom-16 left-0 right-0 px-4 py-3 bg-[#f7f9fb] border-t border-[#eceef0] flex flex-col gap-2">
                <button
                  disabled={!selectedPlan}
                  onClick={() => setIsCheckoutOpen(true)}
                  className={`w-full rounded-xl py-3.5 text-xs font-bold flex justify-center items-center gap-1.5 transition-all shadow-md active:scale-95 duration-200 ${
                    selectedPlan 
                      ? 'bg-[#000000] text-white hover:opacity-90 shadow-slate-900/10' 
                      : 'bg-[#e0e3e5] text-[#76777d] cursor-not-allowed opacity-60'
                  }`}
                >
                  {selectedPlan 
                    ? `${PLANS[selectedPlan].price.toLocaleString()}원 결제 요청 (Toss)` 
                    : '충전 금액 등급을 선택하세요'}
                </button>
              </div>

            </div>
          )}

        </main>

        {/* ============================================================== */}
        {/* ======================= BOTTOM NAV BAR ======================= */}
        {/* ============================================================== */}
        <nav className="absolute bottom-0 left-0 right-0 bg-[#eceef0] border-t border-[#c6c6cd] pb-safe pt-2 z-40 px-4 h-20 flex justify-around items-center rounded-t-2xl shadow-sm">
          {[
            { id: 'home', icon: Home, label: '홈' },
            { id: 'map', icon: MapPin, label: '매장 찾기' },
            { id: 'history', icon: History, label: '내역' },
            { id: 'charge', icon: Wallet, label: '충전' }
          ].map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all duration-200 rounded-full ${
                  isActive 
                    ? 'bg-[#ffdcc3] text-[#2f1500] font-bold scale-[1.03] shadow-sm' 
                    : 'text-[#45464d] hover:bg-[#e0e3e5]/60 hover:text-[#000000]'
                }`}
              >
                <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ============================================================== */}
        {/* ================= MODAL: B2C PAYMENT CHECKOUT ================= */}
        {/* ============================================================== */}
        {isCheckoutOpen && (
          <div className="absolute inset-0 z-50 bg-[#000000]/60 flex items-end animate-slide-up-fade">
            <div className="w-full bg-white rounded-t-[28px] p-6 space-y-4 shadow-2xl animate-slide-up pb-10 border-t border-[#e0e3e5]">
              
              <div className="flex justify-between items-center border-b border-[#eceef0] pb-3">
                <h3 className="text-xs font-bold text-[#191c1e] uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard size={15} className="text-[#904d00]" />
                  토스페이먼츠 PG 결제 브릿지
                </h3>
                <button onClick={closeCheckout} className="p-1 text-slate-400 hover:text-[#000000] rounded-full hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>

              {!isCheckoutSuccess ? (
                <>
                  <div className="bg-[#f7f9fb] p-3.5 rounded-xl border border-[#e0e3e5]">
                    <span className="text-[9px] text-[#76777d] block font-semibold uppercase">결제 가입 상품</span>
                    <div className="flex justify-between items-center text-xs mt-1">
                      <span className="font-bold text-[#191c1e]">{selectedPlan} 등급 선결제 회원권</span>
                      <span className="font-mono font-bold text-[#000000]">
                        ₩{selectedPlan ? PLANS[selectedPlan].price.toLocaleString() : 0}
                      </span>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-[#76777d] uppercase font-bold block">결제 방식</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'card', label: '신용카드' },
                        { key: 'kakaopay', label: '카카오페이' },
                        { key: 'tosspay', label: '토스페이' }
                      ].map(m => (
                        <button
                          key={m.key}
                          onClick={() => setPaymentMethod(m.key as any)}
                          className={`py-2.5 text-[10.5px] rounded-xl font-bold transition-all border ${
                            paymentMethod === m.key 
                              ? 'bg-[#000000] text-white border-black' 
                              : 'bg-white text-[#76777d] border-[#e0e3e5] hover:text-[#000000]'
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
                      <span className="text-[9px] text-[#76777d] uppercase font-bold block font-sans">카드 정보 입력</span>
                      <input 
                        type="number"
                        placeholder="16자리 카드 번호 (- 생략)"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-[#000000] font-mono font-bold text-[#191c1e]"
                      />
                    </div>
                  )}

                  {/* Submit checkout */}
                  <button 
                    onClick={handlePaymentSubmit}
                    className="w-full py-3.5 bg-[#000000] text-white hover:opacity-90 active:scale-95 transition-all text-xs font-bold rounded-xl flex items-center justify-center gap-1 shadow-lg"
                  >
                    일회성 결제 승인 요청
                  </button>
                </>
              ) : (
                // Payment Success screen
                <div className="text-center py-4 space-y-4">
                  <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto border border-emerald-100 shadow-lg">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#191c1e]">선결제 충전 처리가 완료되었습니다!</h4>
                    <p className="text-[10px] text-[#76777d] leading-normal mt-1">
                      충전 즉시 보너스 적립금 비율이 합산되어 선결제 잔액 원장에 승인 계상되었습니다.
                    </p>
                  </div>
                  <div className="bg-[#f7f9fb] p-4 rounded-xl text-xs space-y-1 font-mono max-w-xs mx-auto border border-[#e0e3e5] text-left">
                    <div className="flex justify-between">
                      <span className="text-[#76777d]">실제 결제 금액:</span>
                      <span className="text-[#191c1e]">{selectedPlan ? PLANS[selectedPlan].price.toLocaleString() : 0}원</span>
                    </div>
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>보너스 추가 적립:</span>
                      <span>+{selectedPlan ? Math.round(PLANS[selectedPlan].price * (PLANS[selectedPlan].discountRate / 100)).toLocaleString() : 0}원</span>
                    </div>
                    <div className="h-px bg-[#eceef0] my-2" />
                    <div className="flex justify-between text-[#000000] font-bold">
                      <span>지갑 최종 적립금:</span>
                      <span>{selectedPlan ? Math.round(PLANS[selectedPlan].price * (1 + PLANS[selectedPlan].discountRate / 100)).toLocaleString() : 0}원</span>
                    </div>
                  </div>
                  <button 
                    onClick={closeCheckout}
                    className="px-6 py-2.5 bg-[#000000] text-white rounded-xl text-xs font-bold transition-all active:scale-95 hover:opacity-90"
                  >
                    지갑 홈으로 돌아가기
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
          <div className="absolute inset-0 z-50 bg-[#000000]/60 flex items-center justify-center p-6 animate-fade-in">
            <div className="w-full max-w-xs bg-white rounded-2xl p-5 space-y-4 shadow-2xl relative border border-[#e0e3e5]">
              <button 
                onClick={() => setSelectedReceipt(null)}
                className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100"
              >
                <X size={16} />
              </button>
              
              <div className="text-center pb-2 border-b border-dashed border-[#e0e3e5]">
                <span className="text-[9px] font-bold text-[#904d00] uppercase tracking-widest block font-inter">Digital Receipt</span>
                <h4 className="text-xs font-bold text-[#191c1e] mt-1">전자 지갑 영수증</h4>
                <p className="text-[8px] text-[#76777d] font-mono mt-0.5">No. {selectedReceipt.id}</p>
              </div>

              {/* Receipt details */}
              <div className="space-y-2 text-[11px] font-mono text-[#191c1e]">
                <div className="flex justify-between text-[#76777d]">
                  <span>가맹점:</span>
                  <span>헤어더뷰 발산역점</span>
                </div>
                <div className="flex justify-between text-[#76777d]">
                  <span>정산 일시:</span>
                  <span>{selectedReceipt.date}</span>
                </div>
                <div className="h-px bg-[#eceef0] my-1" />
                <div className="flex justify-between font-bold">
                  <span>거래 항목:</span>
                  <span className="text-right">{selectedReceipt.description}</span>
                </div>
                <div className="flex justify-between text-[#76777d]">
                  <span>공급 가액:</span>
                  <span>{Math.round(selectedReceipt.originalPrice ? selectedReceipt.originalPrice / 1.1 : Math.abs(selectedReceipt.amount) / 1.1).toLocaleString()}원</span>
                </div>
                <div className="flex justify-between text-[#76777d]">
                  <span>부가세 (10%):</span>
                  <span>{Math.round(selectedReceipt.originalPrice ? selectedReceipt.originalPrice - (selectedReceipt.originalPrice / 1.1) : Math.abs(selectedReceipt.amount) - (Math.abs(selectedReceipt.amount) / 1.1)).toLocaleString()}원</span>
                </div>
                {selectedReceipt.savedAmount ? (
                  <>
                    <div className="h-px bg-[#eceef0] my-1" />
                    <div className="flex justify-between text-[#904d00] font-bold">
                      <span>멤버십 특별 혜택:</span>
                      <span>-{selectedReceipt.savedAmount.toLocaleString()}원</span>
                    </div>
                  </>
                ) : null}
                <div className="h-px bg-[#eceef0] my-1" />
                <div className="flex justify-between font-bold text-xs pt-1 text-black">
                  <span>지갑 실 거래액:</span>
                  <span>{Math.abs(selectedReceipt.amount).toLocaleString()}원</span>
                </div>
              </div>

              <div className="bg-[#f7f9fb] p-2.5 rounded-lg border border-[#e0e3e5] text-[8px] text-[#76777d] leading-relaxed text-center">
                ※ 본 영수증은 지갑 원장의 거래 증빙 보관용이며, 세무 상의 정식 현금영수증 및 신용카드 매출전표는 헤어짱 POS 데스크에서 일괄 교부됩니다.
              </div>

              <button 
                onClick={() => {
                  alert('영수증 PDF가 모바일 기기 저장소에 다운로드 완료되었습니다.');
                  setSelectedReceipt(null);
                }}
                className="w-full py-2 bg-[#000000] text-white hover:opacity-90 rounded-xl text-xs font-bold transition-all active:scale-95"
              >
                PDF 다운로드
              </button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* ==================== FAB FOR CHAT SUPPORT ==================== */}
        {/* ============================================================== */}
        <button 
          onClick={() => setIsSupportOpen(true)}
          aria-label="1:1 Chat Support" 
          className="fixed bottom-28 right-4 bg-[#0d1c2f] text-[#76859b] w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg z-40 hover:bg-[#000000] hover:text-white hover:scale-105 active:scale-95 transition-all duration-200"
        >
          <Headphones size={22} />
        </button>

        {/* Support Chat Drawer */}
        {isSupportOpen && (
          <div className="absolute inset-0 z-50 bg-[#000000]/60 flex items-end animate-slide-up-fade">
            <div className="w-full h-[80dvh] bg-white rounded-t-[28px] flex flex-col shadow-2xl animate-slide-up border-t border-[#e0e3e5]">
              
              {/* Support Drawer Header */}
              <div className="flex justify-between items-center px-4 py-3 border-b border-[#eceef0] bg-[#f7f9fb] rounded-t-[28px]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <div>
                    <h4 className="text-xs font-bold text-[#191c1e]">헤어더뷰 발산역점 모바일 서포트</h4>
                    <p className="text-[9px] text-[#76777d]">실시간 상담 응대 대기 중</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSupportOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f7f9fb]">
                {supportChat.map((chat, idx) => (
                  <div 
                    key={idx} 
                    className={`flex flex-col max-w-[85%] ${
                      chat.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                    }`}
                  >
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      chat.sender === 'user' 
                        ? 'bg-[#000000] text-white rounded-tr-none' 
                        : 'bg-white text-[#191c1e] border border-[#e0e3e5] rounded-tl-none shadow-sm'
                    }`}>
                      {chat.text}
                    </div>
                    <span className="text-[8px] text-[#76777d] mt-1 px-1 font-mono">{chat.time}</span>
                  </div>
                ))}
              </div>

              {/* Chat Input form */}
              <form onSubmit={sendSupportMessage} className="p-3 border-t border-[#eceef0] bg-white flex gap-2 items-center">
                <input 
                  type="text" 
                  placeholder="메시지를 입력하세요..."
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  className="flex-1 bg-[#eceef0] border border-[#e0e3e5] rounded-xl px-3 py-2 text-xs text-[#191c1e] focus:outline-none focus:border-[#000000]"
                />
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[#000000] text-white hover:opacity-90 font-bold text-xs rounded-xl transition-all"
                >
                  전송
                </button>
              </form>

            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* ================= MODAL: BARCODE OTP SCANNER ================== */}
        {/* ============================================================== */}
        {isBarcodeOpen && (
          <div className="absolute inset-0 z-50 bg-[#000000]/60 flex items-center justify-center p-6 animate-fade-in">
            <div className="w-full max-w-xs bg-white rounded-3xl p-6 space-y-5 shadow-2xl relative text-center border border-[#e0e3e5]">
              <button 
                onClick={() => setIsBarcodeOpen(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
              
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-[#904d00] uppercase tracking-widest block font-inter">Secure OTP Scanner</span>
                <h4 className="text-sm font-bold text-[#191c1e]">멤버십 바코드 결제</h4>
                <p className="text-[10px] text-[#76777d]">매장 카운터 리더기에 바코드를 스캔하세요.</p>
              </div>

              {/* Barcode Graphic */}
              <div className="bg-[#f7f9fb] border border-[#e0e3e5] p-5 rounded-2xl flex flex-col items-center justify-center space-y-3 relative overflow-hidden">
                
                {/* Fake Barcode Lines */}
                <div className="h-16 w-full flex items-center justify-between px-2 opacity-90">
                  <div className="w-1.5 h-full bg-[#191c1e] rounded-sm"></div>
                  <div className="w-0.5 h-full bg-[#191c1e]"></div>
                  <div className="w-2.5 h-full bg-[#191c1e] rounded-sm"></div>
                  <div className="w-0.5 h-full bg-[#191c1e]"></div>
                  <div className="w-1.5 h-full bg-[#191c1e] rounded-sm"></div>
                  <div className="w-0.5 h-full bg-[#191c1e]"></div>
                  <div className="w-2 h-full bg-[#191c1e] rounded-sm"></div>
                  <div className="w-0.5 h-full bg-[#191c1e]"></div>
                  <div className="w-3 h-full bg-[#191c1e] rounded-sm"></div>
                  <div className="w-0.5 h-full bg-[#191c1e]"></div>
                  <div className="w-1 h-full bg-[#191c1e] rounded-sm"></div>
                  <div className="w-0.5 h-full bg-[#191c1e]"></div>
                  <div className="w-2 h-full bg-[#191c1e] rounded-sm"></div>
                  <div className="w-1.5 h-full bg-[#191c1e] rounded-sm"></div>
                  <div className="w-0.5 h-full bg-[#191c1e] animate-pulse-glow"></div>
                  <div className="w-2.5 h-full bg-[#191c1e] rounded-sm"></div>
                </div>

                <div className="text-sm font-mono font-bold tracking-[0.18em] text-[#191c1e]">
                  {otpCode}
                </div>

                {/* Loading bar for countdown */}
                <div className="w-full bg-[#eceef0] h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#904d00] h-full transition-all duration-1000 ease-linear"
                    style={{ width: `${(barcodeTime / 60) * 100}%` }}
                  ></div>
                </div>

                <div className="flex justify-between items-center w-full px-1 text-[9px] text-[#76777d] font-mono">
                  <span>남은시간: <strong className="text-[#904d00]">{barcodeTime}초</strong></span>
                  <span>매 60초마다 자동 갱신</span>
                </div>
              </div>

              <div className="text-[9px] text-[#76777d] leading-normal bg-[#eceef0]/50 p-2.5 rounded-xl border border-[#e0e3e5]/60 text-left">
                ⚠️ 보안 강화를 위해 생성되는 1회용 일시 OTP 암호입니다. 시간이 만료되면 바코드가 자동으로 교체 갱신됩니다.
              </div>

              <button 
                onClick={() => setIsBarcodeOpen(false)}
                className="w-full py-3 bg-[#000000] text-white font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-md"
              >
                바코드 결제 종료
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
