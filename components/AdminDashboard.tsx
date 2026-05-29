import React, { useState, useMemo } from 'react';
import { 
  Home, History, Wallet, User, Bell, ChevronRight, Plus, 
  CreditCard, Send, Headphones, Sparkles, TrendingUp, Search, 
  MapPin, CheckCircle, HelpCircle, Navigation, DollarSign, X,
  LayoutDashboard, FileSpreadsheet, Sliders, Settings, LogOut,
  AlertCircle, RefreshCcw, Monitor, FileText, ChevronDown, CheckCircle2
} from 'lucide-react';
import { MOCK_HISTORY } from '../constants';
import { numberToKorean } from './AgentOffice';

interface AdminDashboardProps {
  userBalance: number;
  setUserBalance: React.Dispatch<React.SetStateAction<number>>;
  transactions: typeof MOCK_HISTORY;
  setTransactions: React.Dispatch<React.SetStateAction<typeof MOCK_HISTORY>>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  userBalance,
  setUserBalance,
  transactions,
  setTransactions
}) => {
  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'ledger' | 'pos' | 'settings'>('dashboard');
  
  // Quick manual B2B modals inside Ledger
  const [isChargeOpen, setIsChargeOpen] = useState<boolean>(false);
  const [isDeductOpen, setIsDeductOpen] = useState<boolean>(false);
  const [isRefundOpen, setIsRefundOpen] = useState<boolean>(false);
  
  // Ledger input states
  const [chargeAmt, setChargeAmt] = useState<string>('');
  const [chargeMethod, setChargeMethod] = useState<'card' | 'cash' | 'transfer'>('card');
  const [chargePassword, setChargePassword] = useState<string>('');
  const [deductTotal, setDeductTotal] = useState<string>('150000');
  const [deductExclusion, setDeductExclusion] = useState<string>('30000');
  const [deductDiscountRate, setDeductDiscountRate] = useState<number>(0.20);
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
    { id: 1, name: '유지은', balance: 24000, lastVisit: '3일 전', isNotified: false },
    { id: 2, name: '김민준', balance: 12500, lastVisit: '1주일 전', isNotified: false },
    { id: 3, name: '박수진', balance: 45000, lastVisit: '2일 전', isNotified: false }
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
      alert('오프라인 POS(헤어짱/핸드SOS) 대장에 3건의 회원권 정산 매출 일괄 싱크(Macro Auto-Type)가 완벽히 완료되었습니다.');
    }, 2000);
  };

  // Submit Kakao low-balance alert
  const sendLowBalanceNotification = (id: number) => {
    setLowBalanceQueue(prev => prev.map(q => {
      if (q.id === id) {
        alert(`카카오 알림톡이 [${q.name}] 고객에게 전송되었습니다.\n\n[발송 문구]\n${smsTemplate.replace('#{고객명}', q.name).replace('#{차감액}', '0').replace('#{남은잔액}', q.balance.toLocaleString())}`);
        return { ...q, isNotified: true };
      }
      return q;
    }));
  };

  // Calculate Ledger Deduct Invoice
  const deductInvoice = useMemo(() => {
    const total = parseInt(deductTotal) || 0;
    const exclusion = parseInt(deductExclusion) || 0;
    const discountable = Math.max(0, total - exclusion);
    const discountedPart = discountable * (1 - deductDiscountRate);
    const finalDeduct = discountedPart + exclusion;
    const totalSaved = discountable * deductDiscountRate;
    const designerAttribution = Math.round(exclusion + (discountedPart * 0.9));
    return { discountable, discountedPart, finalDeduct, totalSaved, designerAttribution };
  }, [deductTotal, deductExclusion, deductDiscountRate]);

  // Execute manual charge
  const executeManualCharge = () => {
    const amount = parseInt(chargeAmt);
    if (isNaN(amount) || amount <= 0) {
      alert('올바른 금액을 입력하세요.');
      return;
    }
    if (amount >= 1000000 && chargePassword !== 'honey') {
      alert('⚠️ 임계치 초과 보안 락! 관리자 승인 비밀번호(honey)가 필요합니다.');
      return;
    }

    // Process charging
    setUserBalance(prev => prev + amount);
    const newTx = {
      id: Date.now(),
      type: 'charge' as const,
      amount: amount,
      date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
      desc: `수동 회원권 충전 (${chargeMethod === 'card' ? '카드' : chargeMethod === 'cash' ? '현금' : '계좌이체'})`,
      savedAmount: 0,
      originalPrice: amount
    };
    setTransactions(prev => [newTx, ...prev]);
    
    alert(`${amount.toLocaleString()}원 멤버십 충전이 어드민 수동 원장에 승인 반영되었습니다.`);
    setIsChargeOpen(false);
    setChargeAmt('');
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
      id: Date.now(),
      type: 'usage' as const,
      amount: amount,
      date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
      desc: `시술 차감 (${selectedDesigner} 수동 정산)`,
      savedAmount: deductInvoice.totalSaved,
      originalPrice: parseInt(deductTotal)
    };
    setTransactions(prev => [newTx, ...prev]);

    alert(`${amount.toLocaleString()}원 정산 차감이 처리 완료되었습니다.`);
    setIsDeductOpen(false);
  };

  // Run Refund Simulation
  const runRefundSimulation = () => {
    const base = parseInt(refundBase) || 0;
    const penalty = Math.round(base * 0.10); // 10% penalty
    const originalPriceDeducted = Math.round(base * 0.40); // E.g., 40% already used
    const finalRefund = base - penalty - originalPriceDeducted;

    setRefundResult({ base, penalty, originalPriceDeducted, finalRefund });
  };

  return (
    <div className="bg-[#0b0c10] text-[#e3e2e8] min-h-screen flex font-sans overflow-x-hidden select-none">
      
      {/* 1. Left Sidebar Navigation Rail */}
      <nav className="w-[280px] h-screen bg-[#0d0e12] border-r border-white/[0.04] flex flex-col py-6 px-4 shrink-0">
        <div className="mb-8 px-2 flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-tr from-amber-600 to-amber-700 rounded-xl flex items-center justify-center text-white font-serif font-black text-lg italic shadow-lg shadow-amber-500/20">
            V
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight leading-none">Vibe Salon</h1>
            <p className="text-[10px] text-slate-500 mt-1">Management Pro</p>
          </div>
        </div>

        <div className="flex-1 space-y-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'ledger', label: 'Ledger (장부)', icon: FileSpreadsheet },
            { id: 'pos', label: 'POS Config (연동)', icon: Monitor },
            { id: 'settings', label: 'Settings (설정)', icon: Settings }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveMenu(item.id as any)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeMenu === item.id 
                  ? 'bg-amber-600/10 text-amber-500 border border-amber-600/20 shadow-md' 
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="pt-6 border-t border-white/[0.04] space-y-1">
          <button 
            onClick={() => alert('Quick Action이 실행되었습니다. 수동 충전/차감 바로가기를 지원합니다.')}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-600 text-[#0f172a] font-bold text-xs hover:bg-amber-700 transition-colors active:scale-95 duration-200"
          >
            <Plus size={14} strokeWidth={2.5} /> Quick Action
          </button>
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-white transition-colors">
            <LogOut size={16} /> Logout
          </a>
        </div>
      </nav>

      {/* 2. Main Content Area */}
      <main className="flex-1 min-h-screen p-8 flex flex-col relative bg-[#121317]">
        
        {/* Top Header */}
        <header className="flex justify-between items-center pb-6 border-b border-white/[0.06] mb-6">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-wide">
              {activeMenu === 'dashboard' && 'Vibe Manager - Dashboard'}
              {activeMenu === 'ledger' && 'Vibe Ledger - 장부 대장'}
              {activeMenu === 'pos' && 'POS Integration Control'}
              {activeMenu === 'settings' && 'Template & Settings'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">헤어더뷰 발산역점 • 원장님용 관리 패널</p>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 bg-slate-900 border border-white/[0.04] rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-all relative">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-amber-500 font-bold border border-white/[0.08]">
                HN
              </div>
              <span className="text-xs font-bold text-white hidden sm:inline">허니 원장님</span>
            </div>
          </div>
        </header>

        {/* --- MENU VIEW CONDITIONAL RENDERING --- */}
        
        {/* TAB 1: B2B Dashboard */}
        {activeMenu === 'dashboard' && (
          <div className="space-y-6 animate-fade-in flex-1 flex flex-col justify-between">
            {/* Top Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Daily Revenue */}
              <div className="bg-[#1a1b20]/60 backdrop-blur-md rounded-2xl p-5 border border-white/[0.06] relative overflow-hidden group hover:border-amber-600/30 transition-colors">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-600/5 rounded-full blur-2xl" />
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">오늘 총 매출</span>
                <div className="flex items-baseline gap-2 mt-4">
                  <span className="text-2xl font-mono font-bold text-white">₩3,240,000</span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold font-sans flex items-center gap-0.5">
                    ▲ +12%
                  </span>
                </div>
              </div>
              
              {/* Card 2: Daily Deductions */}
              <div className="bg-[#1a1b20]/60 backdrop-blur-md rounded-2xl p-5 border border-white/[0.06] relative overflow-hidden group hover:border-amber-600/30 transition-colors">
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">오늘 지갑 차감 정산</span>
                <div className="flex items-baseline gap-2 mt-4">
                  <span className="text-2xl font-mono font-bold text-white">₩450,000</span>
                </div>
              </div>

              {/* Card 3: SMS Savings ROI */}
              <div className="bg-[#1a1b20]/60 backdrop-blur-md rounded-2xl p-5 border border-amber-600/20 shadow-[0_0_20px_rgba(217,119,6,0.05)] relative overflow-hidden group hover:border-amber-600/50 transition-colors">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-600/10 rounded-full blur-2xl" />
                <span className="text-[10px] text-amber-500 block uppercase font-bold tracking-wider">누적 알림톡 비용 절약액 (ROI)</span>
                <div className="flex items-baseline gap-2 mt-4">
                  <span className="text-2xl font-mono font-bold text-amber-500">₩128,000</span>
                </div>
              </div>
            </div>

            {/* Layout Grid: Low-Balance Queue & POS Status */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-stretch mt-6">
              
              {/* Left: Low-Balance Queue */}
              <div className="lg:col-span-8 bg-[#1a1b20]/60 rounded-2xl border border-white/[0.06] overflow-hidden flex flex-col">
                <div className="p-4 border-b border-white/[0.06] flex justify-between items-center bg-slate-950/20">
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(217,119,6,0.5)]"></span>
                    선결제 잔액 소진 임박 고객 목록
                  </h3>
                  <span className="text-[9px] bg-amber-500/10 text-amber-500 font-bold px-2 py-0.5 rounded uppercase">Urgent Alert</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.06] text-slate-500 font-bold bg-slate-950/10 font-mono text-[10px] uppercase">
                        <th className="p-3">고객명</th>
                        <th className="p-3">현재 잔액</th>
                        <th className="p-3">최근 방문</th>
                        <th className="p-3 text-right">알림 조치</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.02]">
                      {lowBalanceQueue.map(c => (
                        <tr key={c.id} className="hover:bg-white/[0.01] transition-colors">
                          <td className="p-3 font-semibold text-white">{c.name}</td>
                          <td className="p-3 font-mono font-bold text-rose-400">{c.balance.toLocaleString()}원</td>
                          <td className="p-3 text-slate-400">{c.lastVisit}</td>
                          <td className="p-3 text-right">
                            <button
                              disabled={c.isNotified}
                              onClick={() => sendLowBalanceNotification(c.id)}
                              className={`px-3 py-1.5 rounded-lg text-[10.5px] font-bold transition-all border ${
                                c.isNotified 
                                  ? 'border-slate-800 bg-slate-900 text-slate-600' 
                                  : 'border-amber-600/30 text-amber-500 hover:bg-amber-600/10 hover:border-amber-600/50 active:scale-95'
                              }`}
                            >
                              {c.isNotified ? '알림 완료' : '알림톡 발송'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right: POS Sync status */}
              <div className="lg:col-span-4 bg-[#1a1b20]/60 rounded-2xl border border-amber-600/20 p-5 shadow-[0_0_30px_rgba(217,119,6,0.05)] relative flex flex-col justify-between overflow-hidden">
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-amber-600/5 to-transparent pointer-events-none" />
                
                <div className="relative z-10 flex justify-between items-center border-b border-white/[0.06] pb-3">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <RefreshCcw size={14} className="text-amber-500 animate-spin-slow" />
                    POS 실시간 동기화 상태
                  </h3>
                </div>

                <div className="relative z-10 py-6 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-950 border border-white/[0.06] rounded-full flex items-center justify-center mx-auto shadow-lg relative">
                    <Monitor size={28} className="text-amber-500" />
                    {unsyncedPOSCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full flex items-center justify-center text-[9px] font-bold text-white">
                        {unsyncedPOSCount}
                      </span>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-white">헤어짱 POS 동기화 보류건</h4>
                    <p className="text-[10px] text-slate-500 leading-normal mt-1">
                      {unsyncedPOSCount > 0 
                        ? `정산 완료된 매출 중 ${unsyncedPOSCount}건이 POS에 등록 미승인 상태입니다.` 
                        : '모든 결제 매출 데이터가 헤어짱 POS에 전송 완료되었습니다.'}
                    </p>
                  </div>

                  <button 
                    disabled={unsyncedPOSCount === 0 || isSyncing}
                    onClick={runPOSSync}
                    className={`w-full py-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1 shadow-lg active:scale-95 duration-200 ${
                      unsyncedPOSCount === 0 
                        ? 'bg-slate-800 text-slate-650 cursor-not-allowed' 
                        : 'bg-amber-600 hover:bg-amber-700 text-[#0f172a] shadow-amber-600/10'
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    {isSyncing ? '키보드 매크로 동기화 중...' : 'POS 동기화 강제 실행 (Macro)'}
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: B2B Ledger (Manual controls and simulators) */}
        {activeMenu === 'ledger' && (
          <div className="space-y-6 animate-fade-in flex-1">
            {/* Quick Actions Panel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <button 
                onClick={() => setIsChargeOpen(true)}
                className="bg-[#1a1b20]/60 p-5 rounded-2xl border border-white/[0.06] text-left hover:border-emerald-500/30 transition-all group flex justify-between items-center"
              >
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">➕ 멤버십 수동 충전</h4>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">오입력 한글 실시간 번역 및 고액 2차 한도 인증 락 탑재</p>
                </div>
                <ChevronRight size={18} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
              </button>

              <button 
                onClick={() => setIsDeductOpen(true)}
                className="bg-[#1a1b20]/60 p-5 rounded-2xl border border-white/[0.06] text-left hover:border-indigo-500/30 transition-all group flex justify-between items-center"
              >
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">✂️ 시술 금액 차감 정산</h4>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">제품/클리닉 할인 제외 및 부가세 자동 분류 실적 수치 연산</p>
                </div>
                <ChevronRight size={18} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
              </button>

              <button 
                onClick={() => {
                  setRefundResult(null);
                  setIsRefundOpen(true);
                }}
                className="bg-[#1a1b20]/60 p-5 rounded-2xl border border-white/[0.06] text-left hover:border-rose-500/30 transition-all group flex justify-between items-center"
              >
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-rose-400 transition-colors">🔄 중도 해지/환불 시뮬레이터</h4>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">공정위 10% 위약금 및 기이용 실적 정가 소멸 공제 공식 연동</p>
                </div>
                <ChevronRight size={18} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Reconciliation History List */}
            <div className="bg-[#1a1b20]/60 rounded-2xl border border-white/[0.06] p-5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">매장 매출 정산 대장 목록 (최근 10건)</h3>
              
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1 no-scrollbar text-xs">
                {transactions.map(t => (
                  <div key={t.id} className="bg-slate-950 p-3 rounded-xl border border-white/[0.02] flex justify-between items-center hover:border-slate-800 transition-colors">
                    <div>
                      <span className="text-[9px] text-slate-500 block font-mono">{t.date}</span>
                      <span className="font-semibold text-slate-200">{t.desc}</span>
                    </div>
                    <div className="text-right">
                      <span className={`font-mono font-bold ${
                        t.type === 'charge' ? 'text-emerald-400' : 'text-slate-200'
                      }`}>
                        {t.type === 'charge' ? '+' : '-'}{t.amount.toLocaleString()}원
                      </span>
                      {t.savedAmount ? (
                        <span className="text-[9px] text-amber-500 block">추가 적립/할인 혜택: +{t.savedAmount.toLocaleString()}원</span>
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
          <div className="space-y-6 animate-fade-in flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* POS Setup configuration */}
              <div className="bg-[#1a1b20]/60 rounded-2xl border border-white/[0.06] p-5 space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">POS API 연동 설정</h3>
                
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 uppercase font-bold block">연동할 레거시 POS 사 지정</span>
                    <select className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500">
                      <option className="bg-slate-900">헤어짱 (Hairzzang Web Version)</option>
                      <option className="bg-slate-900">핸드SOS (Handsos IE Wrapper)</option>
                      <option className="bg-slate-900">뷰티짱 (Beautyzzang OS)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 uppercase font-bold block">Vibe Extension 연동 시큐리티 토큰</span>
                    <div className="relative">
                      <input 
                        type="text" 
                        readOnly 
                        value="vibe_scr_token_7984677972884946553_sec"
                        className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-slate-400 font-mono" 
                      />
                      <button 
                        onClick={() => alert('새로운 연동 토큰이 발행되었습니다.')}
                        className="absolute right-2 top-1 px-2 py-1 bg-slate-800 text-slate-300 rounded text-[9px] font-bold"
                      >
                        재발행
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-indigo-950/20 border border-indigo-500/10 rounded-xl text-[10.5px] leading-normal text-slate-400">
                    <span className="text-indigo-300 font-bold block mb-0.5">💡 PC 로컬 가상 키보드 에이전트 브릿지</span>
                    Windows counter PC 백그라운드에서 동작할 <strong>Vibe Local Agent</strong>를 가동시켜 키보드 시뮬레이터(Keystroke macro)를 활성화하면, 실시간 매출 동기화 기능이 강제로 트리거됩니다.
                  </div>
                </div>
              </div>

              {/* POS Status Summary */}
              <div className="bg-[#1a1b20]/60 rounded-2xl border border-white/[0.06] p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">POS 동기화 누적 보고</h3>
                  <p className="text-[10px] text-slate-500 leading-normal">오늘 가동 중인 로컬 에이전트 매크로 타이핑 성공률 및 감사 지표</p>
                </div>

                <div className="space-y-3 py-4 text-xs font-mono">
                  <div className="flex justify-between border-b border-white/[0.02] pb-1">
                    <span className="text-slate-500">매크로 타이핑 오류율:</span>
                    <span className="text-emerald-400">0.0% (Clean)</span>
                  </div>
                  <div className="flex justify-between border-b border-white/[0.02] pb-1">
                    <span className="text-slate-500">평균 동기화 소요시간:</span>
                    <span>1.2s (Fast)</span>
                  </div>
                  <div className="flex justify-between border-b border-white/[0.02] pb-1">
                    <span className="text-slate-500">오늘 자동 연동 정산 처리:</span>
                    <span>12건 성공</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => alert('Windows PC용 Vibe Agent 설치 파일(.exe) 다운로드가 시작되었습니다.')}
                    className="flex-1 py-2 bg-slate-900 border border-white/[0.04] text-white hover:text-amber-500 text-[10.5px] font-bold rounded-xl transition-all"
                  >
                    에이전트 다운로드
                  </button>
                  <button 
                    onClick={() => alert('크롬 브라우저용 Vibe Scraper 확장도구(.crx) 등록 파일 다운로드가 완료되었습니다.')}
                    className="flex-1 py-2 bg-slate-900 border border-white/[0.04] text-white hover:text-amber-500 text-[10.5px] font-bold rounded-xl transition-all"
                  >
                    익스텐션 다운로드
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: 어드민 설정 (Kakao templates, Variables, Flow Diagram links) */}
        {activeMenu === 'settings' && (
          <div className="space-y-6 animate-fade-in flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Kakao Notify Template editor */}
              <div className="bg-[#1a1b20]/60 rounded-2xl border border-white/[0.06] p-5 space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">카카오 알림톡 발송 템플릿 제어</h3>
                
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 uppercase font-bold block">소진 임박 발송 템플릿</span>
                    <textarea 
                      rows={6}
                      value={smsTemplate}
                      onChange={(e) => setSmsTemplate(e.target.value)}
                      className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-sans"
                    />
                  </div>

                  <div className="bg-[#0a0a0c] p-2.5 rounded-xl border border-white/[0.02] text-[10.5px] text-slate-500 leading-normal space-y-1">
                    <span className="text-amber-600 font-bold block mb-0.5">사용 가능한 예약 변수 (Variables)</span>
                    <div className="flex gap-2">
                      <code>#{`{고객명}`}</code>
                      <code>#{`{차감액}`}</code>
                      <code>#{`{남은잔액}`}</code>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stitch Generated flow diagrams catalog links */}
              <div className="bg-[#1a1b20]/60 rounded-2xl border border-white/[0.06] p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Google Stitch 생성 유저플로우 도면</h3>
                  <p className="text-[10px] text-slate-500 leading-normal">스티치 서버에 백업 및 등록되어 있는 아키텍처 및 계층 유저플로우 도면</p>
                </div>

                <div className="space-y-2 py-4 text-xs font-mono">
                  <a 
                    href="https://stitch.withgoogle.com/canvas/projects/4751362254642508474/screens/8488777c5c30490498f0038771b0b6d3"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-between items-center p-2.5 bg-slate-950 border border-white/[0.02] rounded-xl text-slate-300 hover:border-amber-600/30 transition-colors"
                  >
                    <span>📱 B2C 모바일 앱 유저플로우</span>
                    <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">ID: 8488777c</span>
                  </a>
                  <a 
                    href="https://stitch.withgoogle.com/canvas/projects/4751362254642508474/screens/968d050711bd4b78bc1ac7cf6db6e8d0"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-between items-center p-2.5 bg-slate-950 border border-white/[0.02] rounded-xl text-slate-300 hover:border-amber-600/30 transition-colors"
                  >
                    <span>🖥️ B2B 어드민 아키텍처 플로우</span>
                    <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">ID: 968d0507</span>
                  </a>
                </div>

                <button 
                  onClick={() => alert('Google Stitch 캔버스와의 토큰 싱크가 최신 상태로 완료되었습니다.')}
                  className="w-full py-2.5 bg-slate-900 border border-white/[0.04] text-white hover:text-amber-500 text-xs font-bold rounded-xl transition-all"
                >
                  Stitch 캔버스 동기화 갱신
                </button>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* ============================================================== */}
      {/* ================= MODAL: 1) LEDGER MANUAL CHARGE ============== */}
      {/* ============================================================== */}
      {isChargeOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12131a] border border-white/[0.08] rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 animate-fade-in text-xs">
            <div className="flex justify-between items-center pb-1">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Plus size={16} className="text-emerald-400" />
                원장 수동 회원권 충전
              </h3>
              <button onClick={() => setIsChargeOpen(false)} className="p-1 text-slate-400 hover:text-white rounded-full">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-[9px] text-slate-500 uppercase font-bold block">1. 충전 프리셋</span>
              <div className="grid grid-cols-3 gap-2">
                {['250000', '450000', '650000'].map(p => (
                  <button
                    key={p}
                    onClick={() => setChargeAmt(p)}
                    className="py-1.5 bg-slate-900 border border-white/[0.04] hover:border-emerald-500 hover:text-white text-[10.5px] rounded-xl text-slate-400 font-semibold"
                  >
                    {parseInt(p).toLocaleString()}원
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[9px] text-slate-500 uppercase font-bold block">2. 충전 금액 입력</span>
              <div className="relative">
                <input 
                  type="number"
                  placeholder="충전 금액 직접 입력"
                  value={chargeAmt}
                  onChange={(e) => setChargeAmt(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono font-bold"
                />
                <span className="absolute right-4 top-3 text-slate-500 text-xs font-semibold">원</span>
              </div>
              {chargeAmt && (
                <div className="bg-slate-950 px-3 py-2 rounded-xl border border-white/[0.02] flex justify-between items-center text-xs">
                  <span className="text-[10px] text-slate-500">한글 실시간 번역:</span>
                  <span className="font-bold text-emerald-400">{numberToKorean(parseInt(chargeAmt))}</span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="text-[9px] text-slate-500 uppercase font-bold block">3. 결제 수단</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'card', label: '신용카드' },
                  { key: 'cash', label: '현금영수증' },
                  { key: 'transfer', label: '계좌이체' }
                ].map(m => (
                  <button
                    key={m.key}
                    onClick={() => setChargeMethod(m.key as any)}
                    className={`py-2 text-[10.5px] rounded-xl font-bold transition-all ${
                      chargeMethod === m.key 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-slate-900 border border-white/[0.04] text-slate-400'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* High limit pass lock check */}
            {chargeAmt && parseInt(chargeAmt) >= 1000000 && (
              <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-3 space-y-2">
                <span className="text-rose-400 font-bold block">⚠️ 1회 충전 한도 초과 (100만 원 이상)</span>
                <p className="text-[10.5px] text-slate-400 leading-normal">관리자 2차 인증 패스워드를 입력하세요.</p>
                <input 
                  type="password"
                  placeholder="관리자 암호 입력 ('honey')"
                  value={chargePassword}
                  onChange={(e) => setChargePassword(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-rose-500/20 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button onClick={() => setIsChargeOpen(false)} className="flex-1 py-2 bg-slate-900 border border-white/[0.04] rounded-xl text-slate-400 hover:text-white transition-all">
                취소
              </button>
              <button onClick={executeManualCharge} className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg">
                충전 완료
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ================= MODAL: 2) LEDGER DEDUCTION CALCULATOR ======= */}
      {/* ============================================================== */}
      {isDeductOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12131a] border border-white/[0.08] rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 animate-fade-in text-xs">
            <div className="flex justify-between items-center pb-1">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Calculator size={16} className="text-indigo-400" />
                시술 금액 차감 정산 계산기
              </h3>
              <button onClick={() => setIsDeductOpen(false)} className="p-1 text-slate-400 hover:text-white rounded-full">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 uppercase font-bold block">담당 디자이너</span>
              <select 
                value={selectedDesigner}
                onChange={(e) => setSelectedDesigner(e.target.value)}
                className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              >
                {['민우 실장', '수진 부원장', '하은 디자이너'].map(d => (
                  <option key={d} value={d} className="bg-slate-900">{d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 uppercase font-bold block">총 시술 청구 금액</span>
              <div className="relative">
                <input 
                  type="number"
                  value={deductTotal}
                  onChange={(e) => setDeductTotal(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
                <span className="absolute right-3 top-2 text-slate-500">원</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 uppercase font-bold block flex justify-between">
                <span>할인 제외 품목 금액</span>
                <span className="text-amber-500 font-normal">※ 약품/클리닉 제외</span>
              </label>
              <div className="relative">
                <input 
                  type="number"
                  value={deductExclusion}
                  onChange={(e) => setDeductExclusion(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
                <span className="absolute right-3 top-2 text-slate-500">원</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 uppercase font-bold block">회원 등급 할인 세팅</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { rate: 0.20, label: 'BLACK (20%)' },
                  { rate: 0.15, label: 'PURPLE (15%)' },
                  { rate: 0.10, label: 'RED (10%)' }
                ].map(r => (
                  <button
                    key={r.rate}
                    onClick={() => setDeductDiscountRate(r.rate)}
                    className={`py-1.5 rounded-lg font-bold transition-all text-[10px] ${
                      deductDiscountRate === r.rate 
                        ? 'bg-indigo-650 text-white' 
                        : 'bg-slate-900 border border-white/[0.04] text-slate-400'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-white/[0.03] space-y-1 text-xs">
              <div className="flex justify-between text-slate-500 text-[9px] uppercase font-mono pb-1 border-b border-white/[0.02]">
                <span>Invoice 정산서</span>
                <span>VAT포함</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">할인 시술 대상액:</span>
                <span>{deductInvoice.discountable.toLocaleString()}원</span>
              </div>
              <div className="flex justify-between text-indigo-400">
                <span>회원 혜택 차감 (-{deductDiscountRate * 100}%):</span>
                <span>-{deductInvoice.totalSaved.toLocaleString()}원</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">제외액 가산:</span>
                <span>+{parseInt(deductExclusion).toLocaleString()}원</span>
              </div>
              <div className="h-px bg-white/[0.08] my-1" />
              <div className="flex justify-between text-white font-bold text-sm">
                <span>Vibe 최종 차감액:</span>
                <span className="text-emerald-400">{deductInvoice.finalDeduct.toLocaleString()}원</span>
              </div>
              <div className="text-[10px] text-slate-400 pt-1 leading-normal border-t border-white/[0.02] mt-2">
                디자이너 인센티브 정합 실적: <strong>{deductInvoice.designerAttribution.toLocaleString()}원</strong>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => setIsDeductOpen(false)} className="flex-1 py-2 bg-slate-900 border border-white/[0.04] rounded-xl text-slate-400 hover:text-white transition-all">
                취소
              </button>
              <button onClick={executeManualDeduct} className="flex-1 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg">
                차감 처리 승인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ================= MODAL: 3) LEDGER REFUND SIMULATOR ============ */}
      {/* ============================================================== */}
      {isRefundOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12131a] border border-white/[0.08] rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 animate-fade-in text-xs">
            <div className="flex justify-between items-center pb-1">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <RefreshCw size={16} className="text-rose-400" />
                회원권 중도 중지/환불 시뮬레이터
              </h3>
              <button onClick={() => setIsRefundOpen(false)} className="p-1 text-slate-400 hover:text-white rounded-full">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 uppercase font-bold block">환불 신청할 충전 원금 총액</span>
              <div className="relative">
                <input 
                  type="number"
                  value={refundBase}
                  onChange={(e) => setRefundBase(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500 font-mono"
                />
                <span className="absolute right-3 top-2 text-slate-500">원</span>
              </div>
            </div>

            <button 
              onClick={runRefundSimulation}
              className="w-full py-2 bg-rose-950/20 border border-rose-500/30 text-rose-400 hover:bg-rose-950/40 font-bold rounded-xl transition-all"
            >
              환불 계산 시뮬레이션 가동
            </button>

            {/* Refund result output sheet */}
            {refundResult && (
              <div className="bg-slate-950/80 p-3 rounded-xl border border-white/[0.03] space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-500 text-[9px] uppercase border-b border-white/[0.02] pb-1">
                  <span>공제 상세 명세</span>
                  <span>FTC 가이드라인</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">최초 결제 총액:</span>
                  <span>{refundResult.base.toLocaleString()}원</span>
                </div>
                <div className="flex justify-between text-rose-400">
                  <span>위약금 공제 (원금의 10%):</span>
                  <span>-{refundResult.penalty.toLocaleString()}원</span>
                </div>
                <div className="flex justify-between text-rose-400">
                  <span>기이용 시술비 공제 (비할인 정가 기준):</span>
                  <span>-{refundResult.originalPriceDeducted.toLocaleString()}원</span>
                </div>
                <div className="h-px bg-white/[0.08] my-1" />
                <div className="flex justify-between text-white font-bold text-sm">
                  <span>원장 최종 반환(환불)액:</span>
                  <span className="text-amber-500">{refundResult.finalRefund.toLocaleString()}원</span>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button onClick={() => setIsRefundOpen(false)} className="flex-1 py-2 bg-slate-900 border border-white/[0.04] rounded-xl text-slate-400 hover:text-white transition-all">
                닫기
              </button>
              <button 
                disabled={!refundResult}
                onClick={() => {
                  alert('환불 처리가 원장에 반영되었습니다. 고객 지갑의 해당 회원권이 정지/삭제 처리되었습니다.');
                  setIsRefundOpen(false);
                }}
                className={`flex-1 py-2 font-bold rounded-xl transition-all ${
                  refundResult ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                환불 승인 확정
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
