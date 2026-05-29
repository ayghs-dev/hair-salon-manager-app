import React, { useState, useMemo } from 'react';
import { 
  Home, History, Wallet, User, Bell, ChevronRight, Plus, 
  CreditCard, Send, Headphones, Sparkles, TrendingUp, Search, 
  MapPin, CheckCircle, HelpCircle, Navigation, DollarSign, X,
  LayoutDashboard, FileSpreadsheet, Sliders, Settings, LogOut,
  AlertCircle, RefreshCcw, Monitor, FileText, ChevronDown, CheckCircle2,
  Calculator, Lock, MessageSquare, ShieldCheck
} from 'lucide-react';
import { MOCK_HISTORY } from '../constants';

interface AdminDashboardProps {
  userBalance: number;
  setUserBalance: React.Dispatch<React.SetStateAction<number>>;
  transactions: typeof MOCK_HISTORY;
  setTransactions: React.Dispatch<React.SetStateAction<typeof MOCK_HISTORY>>;
}

// self-contained helper to convert numbers to Korean characters
export const numberToKorean = (num: number): string => {
  if (isNaN(num) || num <= 0) return '';
  const units = ['', '십', '백', '천'];
  const bigUnits = ['', '만', '억', '조'];
  const digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  
  let result = '';
  let parts = [];
  
  let temp = num;
  while (temp > 0) {
    parts.push(temp % 10000);
    temp = Math.floor(temp / 10000);
  }
  
  for (let i = 0; i < parts.length; i++) {
    let part = parts[i];
    if (part === 0) continue;
    
    let partStr = '';
    let unitIdx = 0;
    while (part > 0) {
      let digit = part % 10;
      if (digit > 0) {
        let prefix = (digit === 1 && unitIdx > 0) ? '' : digits[digit];
        partStr = prefix + units[unitIdx] + partStr;
      }
      part = Math.floor(part / 10);
      unitIdx++;
    }
    result = partStr + bigUnits[i] + ' ' + result;
  }
  return result.trim() + ' 원';
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  userBalance,
  setUserBalance,
  transactions,
  setTransactions
}) => {
  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'ledger' | 'pos' | 'settings'>('dashboard');
  
  // Ledger input states
  const [chargeAmt, setChargeAmt] = useState<string>('500000');
  const [chargeMethod, setChargeMethod] = useState<'card' | 'cash' | 'transfer'>('card');
  const [chargePassword, setChargePassword] = useState<string>('');
  
  // Deduction Calculator states
  const [deductTotal, setDeductTotal] = useState<string>('150000');
  const [deductExclusion, setDeductExclusion] = useState<string>('30000');
  const [deductDiscountRate, setDeductDiscountRate] = useState<number>(0.10);
  const [selectedDesigner, setSelectedDesigner] = useState<string>('민우 실장');

  // Refund simulator states
  const [refundBase, setRefundBase] = useState<string>('500000');
  const [refundResult, setRefundResult] = useState<any | null>(null);

  // Settings template states
  const [smsTemplate, setSmsTemplate] = useState<string>(
    '안녕하세요 #{고객명}님, Vibe 멤버십 차감 완료 알림입니다.\n- 차감금액: #{차감액}원\n- 남은잔액: #{남은잔액}원\n다음 시술도 정성껏 모시겠습니다.'
  );

  // Low-Balance queue mock
  const [lowBalanceQueue, setLowBalanceQueue] = useState([
    { id: 1, name: 'Yoo Ji-eun', balance: 24000, lastVisit: '3일 전', isNotified: false, tier: 'Premium' },
    { id: 2, name: 'Kim Min-jun', balance: 12500, lastVisit: '1주일 전', isNotified: false, tier: 'Standard' },
    { id: 3, name: 'Park Soo-jin', balance: 45000, lastVisit: '어제', isNotified: false, tier: 'VIP Member' }
  ]);

  // Unsynced POS queue mock
  const [unsyncedPOSCount, setUnsyncedPOSCount] = useState<number>(3);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Run POS Sync macro animation
  const runPOSSync = () => {
    if (unsyncedPOSCount === 0) return;
    setIsSyncing(true);
    setTimeout(() => {
      setUnsyncedPOSCount(0);
      setIsSyncing(false);
      
      // Also add POS sync event log
      const newTx = {
        id: 't_sync_' + Date.now(),
        type: 'usage' as const,
        amount: 0,
        balanceAfter: userBalance,
        date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
        description: '헤어짱 POS 동기화 일괄 승인 완료 (매크로 싱크)',
      };
      setTransactions(prev => [newTx, ...prev]);
      alert('오프라인 POS(헤어짱/핸드SOS) 대장에 3건의 회원권 정산 매출 일괄 싱크(Macro Auto-Type)가 완벽히 완료되었습니다.');
    }, 2000);
  };

  // Submit Kakao low-balance alert
  const sendLowBalanceNotification = (id: number) => {
    setLowBalanceQueue(prev => prev.map(q => {
      if (q.id === id) {
        const formattedMsg = smsTemplate
          .replace('#{고객명}', q.name)
          .replace('#{차감액}', '0')
          .replace('#{남은잔액}', q.balance.toLocaleString());
        
        alert(`카카오 알림톡이 [${q.name}] 고객에게 전송되었습니다.\n\n[발송 문구]\n${formattedMsg}`);
        return { ...q, isNotified: true };
      }
      return q;
    }));
  };

  // Notify all remaining low balance members
  const notifyAllMembers = () => {
    let notifiedCount = 0;
    setLowBalanceQueue(prev => prev.map(q => {
      if (!q.isNotified) {
        notifiedCount++;
        return { ...q, isNotified: true };
      }
      return q;
    }));
    
    if (notifiedCount > 0) {
      alert(`선결제 임박 잔액 대상 고객 ${notifiedCount}명에게 카카오 안내 알림톡 전송이 예약되었습니다.`);
    } else {
      alert('이미 알림 발송이 모두 완료되었습니다.');
    }
  };

  // Calculate Ledger Deduct Invoice
  const deductInvoice = useMemo(() => {
    const total = parseInt(deductTotal) || 0;
    const exclusion = parseInt(deductExclusion) || 0;
    const discountable = Math.max(0, total - exclusion);
    
    // final calculation
    const discountedPart = discountable * (1 - deductDiscountRate);
    const finalDeduct = Math.round(discountedPart + exclusion);
    const totalSaved = Math.round(discountable * deductDiscountRate);
    
    // designer incentive attribution (90% of discounted part + exclusion)
    const designerAttribution = Math.round(exclusion + (discountedPart * 0.9));
    
    return { discountable, discountedPart, finalDeduct, totalSaved, designerAttribution };
  }, [deductTotal, deductExclusion, deductDiscountRate]);

  // Execute manual charge
  const executeManualCharge = () => {
    const amount = parseInt(chargeAmt.replace(/,/g, ''));
    if (isNaN(amount) || amount <= 0) {
      alert('올바른 금액을 입력하세요.');
      return;
    }
    
    if (amount >= 1000000 && chargePassword !== 'honey') {
      alert('⚠️ 임계치 초과 보안 락! 관리자 승인 비밀번호(honey)가 일치하지 않습니다.');
      return;
    }

    // Process charging
    setUserBalance(prev => prev + amount);
    const newTx = {
      id: 't_adm_c_' + Date.now(),
      type: 'charge' as const,
      amount: amount,
      balanceAfter: userBalance + amount,
      date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
      description: `원장 수동 충전 (${chargeMethod === 'card' ? '카드' : chargeMethod === 'cash' ? '현금' : '계좌이체'})`,
      savedAmount: 0,
      originalPrice: amount
    };
    setTransactions(prev => [newTx, ...prev]);
    
    alert(`${amount.toLocaleString()}원 멤버십 충전이 어드민 수동 원장에 승인 반영되었습니다.`);
    setChargePassword('');
  };

  // Execute manual deduction
  const executeManualDeduct = () => {
    const amount = deductInvoice.finalDeduct;
    if (amount > userBalance) {
      alert('고객의 선결제 잔액이 부족합니다.');
      return;
    }

    setUserBalance(prev => prev - amount);
    const newTx = {
      id: 't_adm_d_' + Date.now(),
      type: 'usage' as const,
      amount: -amount,
      balanceAfter: userBalance - amount,
      date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
      description: `시술 차감 (${selectedDesigner} 수동 정산)`,
      savedAmount: deductInvoice.totalSaved,
      originalPrice: parseInt(deductTotal)
    };
    setTransactions(prev => [newTx, ...prev]);

    alert(`${amount.toLocaleString()}원 정산 차감이 처리 완료되었습니다.`);
  };

  // Run Refund Simulation
  const runRefundSimulation = () => {
    const base = parseInt(refundBase.replace(/,/g, '')) || 0;
    const penalty = Math.round(base * 0.10); // 10% penalty
    const bonusRollback = Math.round(base * 0.05); // 5% bonus rollback representation
    const finalRefund = base - penalty - bonusRollback;

    setRefundResult({ base, penalty, bonusRollback, finalRefund });
  };

  // Confirm Refund Transaction
  const executeRefund = () => {
    if (!refundResult) return;
    const refundAmt = refundResult.finalRefund;
    
    setUserBalance(0); // clear balance as membership is refunded
    const newTx = {
      id: 't_refund_' + Date.now(),
      type: 'usage' as const,
      amount: -userBalance,
      balanceAfter: 0,
      date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
      description: `중도 해지 및 환불 승인 (환불액: ${refundAmt.toLocaleString()}원)`,
    };
    setTransactions(prev => [newTx, ...prev]);
    alert('환불 처리가 완료되었습니다. 고객 지갑 계정이 정지/초기화 되었습니다.');
    setRefundResult(null);
  };

  return (
    <div className="bg-[#121317] text-[#e3e2e8] min-h-screen flex font-sans overflow-x-hidden select-none">
      
      {/* ============================================================== */}
      {/* ================ 1. LEFT SIDEBAR NAVIGATION RAIL ============= */}
      {/* ============================================================== */}
      <aside className="fixed left-0 top-0 h-full w-[280px] flex flex-col py-6 space-y-6 bg-[#121317]/60 backdrop-blur-xl border-r border-[#464555]/10 shadow-[0_0_15px_rgba(79,70,229,0.05)] z-40">
        <div className="px-6 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center shadow-lg shadow-indigo-600/10">
              <span className="text-xl font-black text-[#dad7ff] font-serif italic">V</span>
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-white leading-none">Obsidian Reserve</h1>
              <p className="text-[10px] text-[#c7c4d8] opacity-70 mt-1 uppercase tracking-wider">Management Pro</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4">
          <ul className="space-y-1.5">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'ledger', label: 'Ledger (장부)', icon: FileSpreadsheet },
              { id: 'pos', label: 'POS Config (연동)', icon: Monitor },
              { id: 'settings', label: 'Settings (설정)', icon: Settings }
            ].map(item => {
              const isActive = activeMenu === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveMenu(item.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all duration-200 ${
                      isActive 
                        ? 'bg-primary-container text-white border-r-4 border-primary font-bold shadow-[0_0_15px_rgba(79,70,229,0.15)]' 
                        : 'text-[#c7c4d8] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <item.icon size={16} className={isActive ? 'text-white' : 'text-[#c7c4d8]'} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Admin Profile bottom block */}
        <div className="px-6 mt-auto pt-6 border-t border-[#464555]/15">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center overflow-hidden border border-white/10 shadow-inner">
              <img 
                alt="Admin Profile" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCDw4VLBRdeuHMZmoregadLgMii5FjL_jy87e4uJZ5bA-z_eo1bRaSEraeCb8XbNIJDsUHN0MzgcG8cFPgDHFOzby8deH5zW1HEyH-63Usb1YPP1mdB1ab5kTCHgLzubeFnrDkQ0PdE6K8xIFzQkf3uVh2FYhSNBtnhpPwa5OkB4Van6gQxYpGewWrtHg8fWqjJvkz5YRHRmYDO8ZpTPljSNrmOhCL8zRXWMpBueZfGAmWnz28jpdA4rY4SKGmIjYZDFuoWdkKBhqg"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-white leading-tight">허니 원장님</p>
              <p className="text-[9px] text-[#c7c4d8] tracking-widest uppercase font-bold mt-0.5">PREMIUM ACCESS</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* =================== 2. MAIN CONTENT AREA ===================== */}
      {/* ============================================================== */}
      <main className="flex-1 min-h-screen ml-[280px] p-8 flex flex-col relative bg-[#121317]">
        
        {/* Top App Bar Header */}
        <header className="fixed top-0 right-0 left-[280px] h-16 flex items-center justify-between px-8 bg-[#121317]/60 backdrop-blur-xl border-b border-[#464555]/15 z-30">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              {activeMenu === 'dashboard' && 'Admin Console - Dashboard'}
              {activeMenu === 'ledger' && 'Vibe Ledger - 장부 계산'}
              {activeMenu === 'pos' && 'POS Integration Control'}
              {activeMenu === 'settings' && 'Template & Settings'}
            </h2>
            <div className="relative group hidden sm:block">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c7c4d8]" />
              <input 
                type="text"
                placeholder="Search members..."
                className="bg-[#1a1b20] border-none rounded-lg pl-9 pr-4 py-1 text-xs focus:ring-1 focus:ring-primary w-[240px] text-white"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-white/5 rounded-full text-[#c7c4d8] hover:text-white transition-colors relative">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
            </button>
            <div className="h-5 w-px bg-[#464555]/30"></div>
            <div className="text-right text-xs">
              <p className="text-[9px] text-[#c7c4d8] uppercase font-mono leading-none">CURRENT SESSION</p>
              <p className="font-semibold text-white mt-1">헤어더뷰 발산역점</p>
            </div>
          </div>
        </header>

        {/* Spacer for Fixed Header */}
        <div className="h-12"></div>

        {/* --- MENU VIEW CONDITIONAL RENDERING --- */}
        
        {/* TAB 1: Dashboard Overview */}
        {activeMenu === 'dashboard' && (
          <div className="space-y-6 mt-6 animate-slide-up-fade">
            
            {/* Bento Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Metric 1: Daily Revenue */}
              <div className="glass-card p-5 rounded-xl glow-gold flex flex-col justify-between">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-[#c7c4d8] uppercase font-bold tracking-wider">DAILY REVENUE (오늘 매출)</span>
                  <TrendingUp size={16} className="text-[#ffc640]" />
                </div>
                <h3 className="text-2xl font-mono font-bold text-[#ffc640] mt-2">₩3,240,000</h3>
                <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full w-fit text-[10px] font-bold mt-3">
                  <span>▲ +12.4% vs yesterday</span>
                </div>
              </div>

              {/* Metric 2: Wallet Deductions */}
              <div className="glass-card p-5 rounded-xl glow-indigo flex flex-col justify-between">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-[#c7c4d8] uppercase font-bold tracking-wider">WALLET DEDUCTIONS (지갑 차감)</span>
                  <CreditCard size={16} className="text-[#c3c0ff]" />
                </div>
                <h3 className="text-2xl font-mono font-bold text-[#c3c0ff] mt-2">₩450,000</h3>
                <p className="text-[10px] text-[#c7c4d8] mt-3">실시간 모바일 원장 차감 승인 12건</p>
              </div>

              {/* Metric 3: Kakao Notify Savings */}
              <div className="glass-card p-5 rounded-xl flex flex-col justify-between">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-[#c7c4d8] uppercase font-bold tracking-wider">KAKAO NOTIFY ROI (비용 절약)</span>
                  <MessageSquare size={16} className="text-[#4edea3]" />
                </div>
                <h3 className="text-2xl font-mono font-bold text-[#4edea3] mt-2">₩128,000</h3>
                <p className="text-[10px] text-[#c7c4d8] mt-3">일반 문자 대비 통신 규격 비용 절감 지표</p>
              </div>
            </div>

            {/* Split Content: Low-Balance Alerts & POS/Calendar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Left Column: Low-Balance Alert Table */}
              <div className="lg:col-span-8 bg-[#1a1b24]/40 rounded-xl border border-[#464555]/10 overflow-hidden flex flex-col">
                <div className="p-5 border-b border-[#464555]/15 flex items-center justify-between bg-black/10">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">선결제 잔액 소진 임박 고객 목록</h3>
                    <p className="text-[10px] text-[#c7c4d8] mt-0.5">고객 선결제 회원권 잔액 5만 원 이하 자동 검출</p>
                  </div>
                  <button 
                    onClick={notifyAllMembers}
                    className="bg-[#4f46e5] text-white hover:bg-[#4f46e5]/90 font-bold px-3 py-1.5 rounded-lg text-[10.5px] transition-all flex items-center gap-1 shadow-md shadow-indigo-600/10 active:scale-95"
                  >
                    <Send size={12} />
                    <span>Notify All (일괄 알림)</span>
                  </button>
                </div>

                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#464555]/10 text-[#c7c4d8] font-bold bg-[#1a1b24]/60 uppercase tracking-widest text-[9px] font-mono">
                        <th className="px-5 py-3">MEMBER (고객)</th>
                        <th className="px-5 py-3">TIER (등급)</th>
                        <th className="px-5 py-3">REMAINING BALANCE (잔액)</th>
                        <th className="px-5 py-3">LAST VISIT (최근방문)</th>
                        <th className="px-5 py-3 text-right">ACTION (알림)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#464555]/10">
                      {lowBalanceQueue.map(c => (
                        <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#343439] flex items-center justify-center font-bold text-[#c3c0ff] border border-white/5">
                                {c.name.substring(0, 1)}
                              </div>
                              <span className="font-semibold text-white">{c.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              c.tier === 'VIP Member' 
                                ? 'bg-amber-500/15 text-[#ffc640]' 
                                : c.tier === 'Premium' 
                                ? 'bg-indigo-500/15 text-[#c3c0ff]' 
                                : 'bg-[#343439] text-[#c7c4d8]'
                            }`}>
                              {c.tier}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-mono font-bold text-rose-400">₩{c.balance.toLocaleString()}</span>
                          </td>
                          <td className="px-5 py-4 text-[#c7c4d8]">{c.lastVisit}</td>
                          <td className="px-5 py-4 text-right">
                            <button
                              disabled={c.isNotified}
                              onClick={() => sendLowBalanceNotification(c.id)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                                c.isNotified 
                                  ? 'border-[#464555]/30 bg-[#1a1b24]/40 text-[#c7c4d8]/40' 
                                  : 'border-[#4f46e5]/40 text-[#c3c0ff] hover:bg-[#4f46e5]/10 hover:border-[#4f46e5]/60 active:scale-95'
                              }`}
                            >
                              {c.isNotified ? '알림 전송완료' : 'Kakao Notify'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Column: POS Sync & Calendar */}
              <div className="lg:col-span-4 space-y-6 flex flex-col">
                {/* POS Sync widget */}
                <div className="glass-card p-5 rounded-xl relative flex flex-col justify-between overflow-hidden">
                  <div className="flex items-center gap-2 mb-4 border-b border-[#464555]/10 pb-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">POS Sync Status</h3>
                  </div>

                  <div className="bg-black/25 rounded-lg p-3 border border-[#464555]/10 mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-white">POS 연결 장비: 정상 가동 중</span>
                      <span className="text-emerald-400 font-mono text-[10px]">Active</span>
                    </div>
                    <span className="text-[9px] text-[#c7c4d8] uppercase block mt-2">마지막 동기화 시점</span>
                    <span className="text-xs text-white block mt-0.5">오늘 17:40 PM</span>
                  </div>

                  <button 
                    disabled={unsyncedPOSCount === 0 || isSyncing}
                    onClick={runPOSSync}
                    className={`w-full py-3 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-lg active:scale-95 duration-200 transition-all ${
                      unsyncedPOSCount === 0 
                        ? 'bg-[#1a1b20] text-[#c7c4d8]/40 cursor-not-allowed border border-[#464555]/10' 
                        : 'bg-[#4f46e5] hover:bg-[#4f46e5]/90 text-white shadow-indigo-600/10'
                    }`}
                  >
                    <RefreshCcw size={13} className={isSyncing ? 'animate-spin' : ''} />
                    <span>{isSyncing ? '키보드 매크로 타이핑 싱크 중...' : `헤어짱 POS 동기화 (${unsyncedPOSCount}건 보류)`}</span>
                  </button>
                </div>

                {/* Upcoming appointments calendar list */}
                <div className="glass-card p-5 rounded-xl flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-[#464555]/10 pb-2">Quick Schedule</h3>
                    <div className="space-y-3">
                      <div className="relative pl-3 border-l-4 border-primary bg-primary/5 p-2 rounded-r-lg">
                        <p className="text-[9px] font-bold text-indigo-400 font-mono uppercase tracking-wider">14:30 - HAIR CUT</p>
                        <p className="text-xs font-bold text-white mt-0.5">David Kang</p>
                        <p className="text-[10px] text-[#c7c4d8]">디자이너: Chloe</p>
                      </div>
                      <div className="relative pl-3 border-l-4 border-emerald-400 bg-emerald-400/5 p-2 rounded-r-lg">
                        <p className="text-[9px] font-bold text-emerald-400 font-mono uppercase tracking-wider">15:00 - SPA CARE</p>
                        <p className="text-xs font-bold text-white mt-0.5">Elena Woo</p>
                        <p className="text-[10px] text-[#c7c4d8]">스탭: Min-gi</p>
                      </div>
                      <div className="relative pl-3 border-l-4 border-amber-400 bg-amber-400/5 p-2 rounded-r-lg">
                        <p className="text-[9px] font-bold text-amber-400 font-mono uppercase tracking-wider">16:15 - COLORING</p>
                        <p className="text-xs font-bold text-white mt-0.5">Sophia Park</p>
                        <p className="text-[10px] text-[#c7c4d8]">디자이너: Chloe</p>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => alert('캘린더 시스템은 현재 외부 POS 일정계와 통합 대기 중입니다.')}
                    className="w-full mt-4 text-[#c7c4d8] hover:text-white text-[10.5px] font-semibold text-center py-1 transition-colors"
                  >
                    전체 일정 달력 열기
                  </button>
                </div>
              </div>

            </div>

            {/* Luxury Salon Interior Ambient Graphic Frame */}
            <div className="relative rounded-xl overflow-hidden h-[180px] group border border-[#464555]/15 mt-6">
              <img 
                alt="Luxury Salon Interior" 
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700 opacity-60" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuOiUl0El1flHJ66Se3HvmiKEYTf7nsPSWPhVghU7arXomjYsfjKpT1hS1MFxbhSJ-D1paDmaJAB3Bb-ZDjfTJntYnthb-C0M-bghgT9O1euBNQY2KK5j3BmxZgtYshTUJTwLaifB8YBI0atkUGZRUwbsDbRuabSq6GvzjkWewYEE-Z40BZLUsK72YOgDWqM_-1kQWa2Og5INZojhIoceWkF1IoqzSnDKdjaaO797mBQzYmRViFUqAm3W2thu34coqVamb1UhMlr9U"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121317] via-transparent to-transparent"></div>
              <div className="absolute bottom-4 left-5 right-5 flex justify-between items-end">
                <div>
                  <p className="text-[9px] text-[#c7c4d8] font-bold uppercase tracking-widest">OBSIDIAN RESERVED ATMOSPHERE</p>
                  <p className="text-sm font-bold text-white mt-1">Vibe Salon Manager - Optimal System Performance</p>
                </div>
                <div className="flex items-center gap-1 text-[#ffc640] text-xs font-semibold">
                  <ShieldCheck size={14} className="text-[#ffc640]" />
                  <span>보안 감사 정합성 통과</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: Ledger Controls */}
        {activeMenu === 'ledger' && (
          <div className="space-y-6 mt-6 animate-slide-up-fade">
            
            {/* Split Top Row: Recharge & Calculator */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Left Column: Manual Recharge */}
              <section className="lg:col-span-6 glass-card rounded-xl p-6 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none"></div>
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#464555]/15">
                    <CreditCard size={18} className="text-[#c3c0ff]" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Manual Membership Recharge</h3>
                  </div>

                  {/* Preset quick buttons */}
                  <div className="grid grid-cols-3 gap-2">
                    {['650000', '450000', '250000'].map(p => (
                      <button
                        key={p}
                        onClick={() => setChargeAmt(p)}
                        className={`py-2 rounded-lg border text-xs font-semibold transition-all ${
                          chargeAmt === p 
                            ? 'bg-primary-container text-white border-[#4f46e5]' 
                            : 'bg-[#1a1b20] border-[#464555]/15 text-[#c7c4d8] hover:border-primary hover:text-white'
                        }`}
                      >
                        {parseInt(p) === 650000 ? '65만 (Black)' : parseInt(p) === 450000 ? '45만 (Purple)' : '25만 (Red)'}
                      </button>
                    ))}
                  </div>

                  {/* Input form */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-[#c7c4d8] uppercase font-bold">충전 금액 지정 (KRW)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c7c4d8] text-xs">₩</span>
                      <input 
                        type="number"
                        placeholder="직접 입력"
                        value={chargeAmt}
                        onChange={(e) => setChargeAmt(e.target.value)}
                        className="w-full bg-[#0d0e12] border border-[#464555]/20 rounded-lg py-2 pl-7 pr-3 text-right font-mono font-bold text-white focus:outline-none focus:border-primary text-sm"
                      />
                    </div>
                    {chargeAmt && (
                      <div className="flex justify-end gap-1 items-center text-[11px] text-[#c3c0ff] mt-1 bg-[#4f46e5]/10 px-3 py-1 rounded border border-[#4f46e5]/20 self-end">
                        <TrendingUp size={11} />
                        <span className="font-bold">{numberToKorean(parseInt(chargeAmt))}</span>
                      </div>
                    )}
                  </div>

                  {/* Payment Method select */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-[#c7c4d8] uppercase font-bold">결제 처리 방식</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'card', label: 'Card (카드)' },
                        { key: 'cash', label: 'Cash (현금)' },
                        { key: 'transfer', label: 'Transfer (이체)' }
                      ].map(m => (
                        <button
                          key={m.key}
                          onClick={() => setChargeMethod(m.key as any)}
                          className={`py-2 text-[10px] rounded-lg font-bold border transition-all ${
                            chargeMethod === m.key 
                              ? 'bg-primary-container text-white border-[#4f46e5]' 
                              : 'bg-[#1d1f27] text-[#c7c4d8] border-[#464555]/15'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Limit alert warnings */}
                  {chargeAmt && parseInt(chargeAmt) >= 1000000 && (
                    <div className="bg-rose-950/20 border border-rose-500/20 rounded-lg p-3 space-y-2">
                      <div className="flex items-start gap-2 text-rose-400">
                        <Lock size={14} className="mt-0.5 shrink-0" />
                        <div>
                          <p className="text-[10px] font-bold">100만 KRW 일회 충전 한도 임계치 도달</p>
                          <p className="text-[9px] text-[#c7c4d8]/80 leading-normal mt-0.5">
                            자금세탁법(AML) 규정에 따라 2차 원장 보안 관리자 승인 비밀번호 입력이 필요합니다.
                          </p>
                        </div>
                      </div>
                      <input 
                        type="password"
                        placeholder="승인 비밀번호 ('honey')"
                        value={chargePassword}
                        onChange={(e) => setChargePassword(e.target.value)}
                        className="w-full bg-[#0a0a0c] border border-rose-500/20 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-rose-500 font-mono font-bold"
                      />
                    </div>
                  )}
                </div>

                <button 
                  onClick={executeManualCharge}
                  className="w-full mt-6 py-2.5 bg-primary-container hover:brightness-110 text-white font-bold text-xs rounded-lg transition-all shadow-md shadow-indigo-600/10 active:scale-95"
                >
                  수동 충전 처리 승인 (Apply Deposit)
                </button>
              </section>

              {/* Right Column: Deduction Calculator */}
              <section className="lg:col-span-6 glass-card rounded-xl p-6 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none"></div>
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#464555]/15">
                    <Calculator size={18} className="text-[#ffc640]" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Treatment Deduction Calculator</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-[#c7c4d8] uppercase font-bold">총 청구 금액</label>
                      <input 
                        type="number"
                        value={deductTotal}
                        onChange={(e) => setDeductTotal(e.target.value)}
                        className="w-full bg-[#0d0e12] border border-[#464555]/20 rounded-lg p-2 text-right font-mono text-white text-xs"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-[#c7c4d8] uppercase font-bold flex justify-between">
                        <span>할인 제외액</span>
                        <span className="text-[#ffc640] font-normal text-[8.5px]">약품/클리닉</span>
                      </label>
                      <input 
                        type="number"
                        value={deductExclusion}
                        onChange={(e) => setDeductExclusion(e.target.value)}
                        className="w-full bg-[#0d0e12] border border-[#464555]/20 rounded-lg p-2 text-right font-mono text-[#ffc640] text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-[#c7c4d8] uppercase font-bold">담당 디자이너</label>
                      <select 
                        value={selectedDesigner}
                        onChange={(e) => setSelectedDesigner(e.target.value)}
                        className="w-full bg-[#0d0e12] border border-[#464555]/20 rounded-lg p-2 text-xs text-white focus:outline-none"
                      >
                        <option value="민우 실장" className="bg-[#121317]">민우 실장 (Senior)</option>
                        <option value="수진 부원장" className="bg-[#121317]">수진 부원장 (Director)</option>
                        <option value="하은 디자이너" className="bg-[#121317]">하은 디자이너 (Staff)</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-[#c7c4d8] uppercase font-bold">회원 등급 할인률</label>
                      <div className="flex gap-1.5">
                        {[
                          { rate: 0.0, label: '0%' },
                          { rate: 0.10, label: '10%' },
                          { rate: 0.20, label: '20%' }
                        ].map(d => (
                          <button
                            key={d.rate}
                            onClick={() => setDeductDiscountRate(d.rate)}
                            className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                              deductDiscountRate === d.rate 
                                ? 'bg-[#ffc640]/25 text-[#ffc640] border-[#ffc640]/55 shadow-inner' 
                                : 'bg-[#1a1b20] border-[#464555]/15 text-[#c7c4d8]'
                            }`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Calculated outputs */}
                  <div className="bg-black/35 rounded-xl p-3 border border-[#464555]/10 space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between text-[#c7c4d8]">
                      <span>시술 대상액 (할인 적용):</span>
                      <span>{deductInvoice.discountable.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between text-indigo-400">
                      <span>멤버십 할인 감면액 (-{deductDiscountRate * 100}%):</span>
                      <span>-{deductInvoice.totalSaved.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between text-[#ffc640]">
                      <span>제외액 가산:</span>
                      <span>+{parseInt(deductExclusion).toLocaleString()}원</span>
                    </div>
                    <div className="h-px bg-[#464555]/20 my-1" />
                    <div className="flex justify-between text-white font-bold">
                      <span>최종 지갑 차감액:</span>
                      <span className="text-emerald-400">₩{deductInvoice.finalDeduct.toLocaleString()}</span>
                    </div>
                    <div className="text-[9px] text-[#c7c4d8]/70 pt-1 border-t border-[#464555]/10 mt-1">
                      디자이너 인센티브 정합 매출액: <strong>{deductInvoice.designerAttribution.toLocaleString()}원</strong>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={executeManualDeduct}
                  className="w-full mt-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-all active:scale-95 shadow-md shadow-emerald-700/10"
                >
                  지갑 시술 차감 처리 (Apply Deduction)
                </button>
              </section>

            </div>

            {/* Refund simulation console widget */}
            <section className="glass-card rounded-xl p-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-rose-500/5 via-transparent to-transparent pointer-events-none"></div>
              <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-2 pb-2 border-b border-[#464555]/15">
                  <RefreshCcw size={18} className="text-rose-400" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Refund Simulation Console</h3>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-6">
                  {/* Base original input */}
                  <div className="flex-1 w-full bg-[#0d0e12] border border-[#464555]/30 p-4 rounded-xl flex flex-col gap-1.5">
                    <span className="text-[10px] text-[#c7c4d8] uppercase font-bold tracking-wider">환불 요청 원금 총액</span>
                    <div className="relative">
                      <input 
                        type="text"
                        value={refundBase}
                        onChange={(e) => setRefundBase(e.target.value)}
                        className="w-full bg-transparent border-b border-[#464555]/40 text-white font-mono font-bold text-right text-base pb-1 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <div className="text-[#464555] hidden md:block">
                    <ChevronRight size={24} />
                  </div>

                  {/* Auto calculated penalties box */}
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex justify-between items-center bg-rose-500/5 border border-rose-500/20 p-2.5 rounded-lg text-xs">
                      <span className="text-[#c7c4d8]">공정위 10% 위약금 차감:</span>
                      <span className="font-mono text-rose-400 font-bold">
                        - ₩{Math.round((parseInt(refundBase.replace(/,/g, '')) || 0) * 0.10).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-amber-500/5 border border-amber-500/20 p-2.5 rounded-lg text-xs">
                      <span className="text-[#c7c4d8]">적립 보너스 회수 공제:</span>
                      <span className="font-mono text-amber-500 font-bold">
                        - ₩{Math.round((parseInt(refundBase.replace(/,/g, '')) || 0) * 0.05).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="text-[#464555] hidden md:block">
                    <ChevronRight size={24} />
                  </div>

                  {/* Calculated return result sheet */}
                  <div className="flex-1 w-full bg-[#181a21] border border-indigo-500/20 p-4 rounded-xl relative overflow-hidden shadow-md">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>
                    <span className="text-[9px] text-[#c3c0ff] uppercase font-bold tracking-wider">Calculated Refund Output</span>
                    <div className="text-right mt-1.5">
                      <span className="font-mono text-base font-bold text-white">₩</span>
                      <span className="font-mono text-xl font-bold text-white">
                        {refundResult ? refundResult.finalRefund.toLocaleString() : '---'}
                      </span>
                    </div>
                    
                    <div className="flex gap-2 mt-3">
                      <button 
                        onClick={runRefundSimulation}
                        className="flex-1 py-1.5 bg-[#343439] hover:bg-[#464555] text-white text-[10.5px] rounded font-bold"
                      >
                        계산하기
                      </button>
                      <button 
                        disabled={!refundResult}
                        onClick={executeRefund}
                        className={`flex-1 py-1.5 text-[10.5px] font-bold rounded ${
                          refundResult 
                            ? 'bg-rose-600 hover:bg-rose-700 text-white active:scale-95' 
                            : 'bg-[#121317] text-[#c7c4d8]/30 cursor-not-allowed border border-[#464555]/10'
                        }`}
                      >
                        환불 확정
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Reconciliation History List */}
            <div className="bg-[#1a1b24]/40 rounded-xl border border-[#464555]/10 p-5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">매장 매출 수동 정산 및 충전 대장 (History)</h3>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {transactions.map(t => (
                  <div key={t.id} className="bg-black/20 p-3 rounded-lg border border-[#464555]/10 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-[9px] text-[#c7c4d8]/60 font-mono block">{t.date}</span>
                      <span className="font-semibold text-white mt-0.5 block">{t.description}</span>
                    </div>
                    <div className="text-right">
                      <span className={`font-mono font-bold ${
                        t.amount >= 0 ? 'text-emerald-400' : 'text-[#e3e2e8]'
                      }`}>
                        {t.amount >= 0 ? '+' : ''}{t.amount.toLocaleString()}원
                      </span>
                      {t.savedAmount ? (
                        <span className="text-[8.5px] text-[#ffc640] block">혜택 +{t.savedAmount.toLocaleString()}원</span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: POS Integration Config */}
        {activeMenu === 'pos' && (
          <div className="space-y-6 mt-6 animate-slide-up-fade">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* POS configuration panel */}
              <div className="glass-card rounded-xl p-5 space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">POS API 연동 게이트웨이</h3>
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#c7c4d8] uppercase font-bold">Legacy POS 사 지정</span>
                    <select className="w-full bg-[#0d0e12] border border-[#464555]/20 rounded-lg p-2 text-white">
                      <option>헤어짱 (Hairzzang Desktop SDK)</option>
                      <option>핸드SOS (Handsos Web Service)</option>
                      <option>뷰티짱 (Beautyzzang Active-X)</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#c7c4d8] uppercase font-bold">Vibe Extension Scraper 연동 토큰</span>
                    <div className="relative">
                      <input 
                        type="text" 
                        readOnly 
                        value="vibe_scr_token_7984677972884946553_sec"
                        className="w-full bg-[#0d0e12] border border-[#464555]/20 rounded-lg p-2 text-[#c7c4d8] font-mono text-xs pr-16" 
                      />
                      <button 
                        onClick={() => alert('연동 API 시큐리티 토큰이 안전하게 재발행되었습니다.')}
                        className="absolute right-2 top-1.5 px-2 py-1 bg-[#343439] hover:bg-[#464555] rounded text-[8px] font-bold text-white"
                      >
                        재발행
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-[#4f46e5]/10 border border-[#4f46e5]/20 rounded-lg text-xs leading-relaxed text-[#c7c4d8]">
                    <span className="text-indigo-300 font-bold block mb-1">💡 PC 로컬 가상 키보드 에이전트 브릿지</span>
                    헤어샵 PC의 윈도우 OS에서 <strong>Vibe Local Agent</strong>를 가동시켜 가상 키보드 타이핑 매크로를 연동해 두면, 원장의 정산 내역이 헤어짱 결제 등록 창에 자동으로 오토 타이핑 입력 및 매출 동기화가 이루어집니다.
                  </div>
                </div>
              </div>

              {/* Sync metrics panel */}
              <div className="glass-card rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">POS 동기화 감사 지표</h3>
                  <p className="text-[10px] text-[#c7c4d8]">자동 오토 타이핑 매크로 실패 및 정합 감사 보고 지표</p>
                </div>
                
                <div className="space-y-3 font-mono text-xs py-4 border-y border-[#464555]/10">
                  <div className="flex justify-between">
                    <span className="text-[#c7c4d8]">매크로 타이핑 오류율:</span>
                    <span className="text-emerald-400 font-bold">0.0% (Perfect Clean)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#c7c4d8]">평균 입력 전송 지연:</span>
                    <span>1.1s (Fast)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#c7c4d8]">오늘 자동 연동 정산 처리:</span>
                    <span className="text-[#c3c0ff]">12건 성공</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button 
                    onClick={() => alert('Vibe Windows Agent 설치본 (.exe) 다운로드가 시작되었습니다.')}
                    className="flex-1 py-2 bg-[#1a1b20] border border-[#464555]/20 text-white hover:text-[#ffc640] text-[10px] font-bold rounded-lg transition-colors"
                  >
                    에이전트 다운로드
                  </button>
                  <button 
                    onClick={() => alert('Vibe Scraper 크롬 확장 프로그램 (.crx) 패키지가 다운로드 폴더로 준비되었습니다.')}
                    className="flex-1 py-2 bg-[#1a1b20] border border-[#464555]/20 text-white hover:text-[#ffc640] text-[10px] font-bold rounded-lg transition-colors"
                  >
                    크롬 익스텐션 (.crx)
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: Template Settings */}
        {activeMenu === 'settings' && (
          <div className="space-y-6 mt-6 animate-slide-up-fade">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Kakao Notify Template Editor */}
              <div className="glass-card rounded-xl p-5 space-y-4">
                <div className="border-b border-[#464555]/15 pb-2">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">카카오 알림톡 발송 템플릿</h3>
                  <p className="text-[10px] text-[#c7c4d8] mt-0.5">고객 지갑 시술 차감 및 충전 시 카카오 푸시 알림 템플릿 설정</p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#c7c4d8] uppercase font-bold">템플릿 본문 정의</span>
                    <textarea 
                      rows={5}
                      value={smsTemplate}
                      onChange={(e) => setSmsTemplate(e.target.value)}
                      className="w-full bg-[#0d0e12] border border-[#464555]/20 rounded-lg p-3 text-white text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  
                  <div className="p-3 bg-[#0d0e12] rounded-lg border border-[#464555]/15 text-[10px] leading-relaxed text-[#c7c4d8]">
                    <span className="text-amber-500 font-bold block mb-1">치환 가상 변수 규격 (Variables)</span>
                    <div className="flex flex-wrap gap-2 font-mono">
                      <code className="bg-[#1a1b20] px-1.5 py-0.5 rounded text-white">#{"{고객명}"}</code>
                      <code className="bg-[#1a1b20] px-1.5 py-0.5 rounded text-white">#{"{차감액}"}</code>
                      <code className="bg-[#1a1b20] px-1.5 py-0.5 rounded text-white">#{"{남은잔액}"}</code>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stitch Generated flow diagrams catalog links */}
              <div className="glass-card rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Google Stitch 생성 유저플로우 도면</h3>
                  <p className="text-[10px] text-[#c7c4d8]">스티치 서버에 백업 등록되어 있는 아키텍처 및 계층 구조 유저플로우 매칭 링크</p>
                </div>

                <div className="space-y-2 py-4 text-xs font-mono">
                  <a 
                    href="https://stitch.withgoogle.com/canvas/projects/4751362254642508474/screens/3ff6494e0beb4991bf7f36dda0d9f16d"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-between items-center p-2.5 bg-black/30 border border-[#464555]/15 rounded-lg text-slate-350 hover:border-indigo-500/30 transition-colors"
                  >
                    <span>📱 B2C 모바일 앱 계층 플로우</span>
                    <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">ID: 3ff6494e</span>
                  </a>
                  <a 
                    href="https://stitch.withgoogle.com/canvas/projects/4751362254642508474/screens/c04459a17e0748229b2c7876a7d3ae6f"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-between items-center p-2.5 bg-black/30 border border-[#464555]/15 rounded-lg text-slate-350 hover:border-indigo-500/30 transition-colors"
                  >
                    <span>🖥️ B2B 어드민 아키텍처 플로우</span>
                    <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">ID: c04459a1</span>
                  </a>
                </div>

                <button 
                  onClick={() => alert('Google Stitch 캔버스와의 연동 상태 동기화 토큰이 갱신되었습니다.')}
                  className="w-full py-2.5 bg-[#1a1b20] border border-[#464555]/20 text-white hover:text-[#ffc640] text-xs font-bold rounded-lg transition-colors mt-4"
                >
                  Stitch 캔버스 동기화 갱신
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Footer Meta */}
        <footer className="mt-auto pt-6 border-t border-[#464555]/15 text-[#c7c4d8]/40 flex justify-between items-center text-[10px]">
          <p>© 2026 Obsidian Reserve Pro • System Version 4.2.0-stable</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Support Center</a>
            <a href="#" className="hover:text-primary transition-colors">Security Audit</a>
          </div>
        </footer>

      </main>

    </div>
  );
};
