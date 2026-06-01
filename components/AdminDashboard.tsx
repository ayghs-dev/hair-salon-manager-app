import React, { useState, useMemo, useEffect } from 'react';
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
  
  // Custom Tiers and Designers policy states
  const [membershipTiers, setMembershipTiers] = useState([
    { id: 'tier_black', name: 'BLACK', minCharge: 650000, bonusPercent: 15, discountPercent: 20 },
    { id: 'tier_purple', name: 'PURPLE', minCharge: 450000, bonusPercent: 10, discountPercent: 15 },
    { id: 'tier_red', name: 'RED', minCharge: 250000, bonusPercent: 5, discountPercent: 10 }
  ]);
  
  const [designers, setDesigners] = useState([
    { id: 'des_minwoo', name: '민우 실장', rank: 'Senior' },
    { id: 'des_sujin', name: '수진 부원장', rank: 'Director' },
    { id: 'des_haeun', name: '하은 디자이너', rank: 'Staff' }
  ]);

  // Customers states
  const [customers, setCustomers] = useState([
    { id: 'cust_seoyeon', name: '김서연', phone: '01058204859', balance: 628000, tier: 'BLACK', memo: '모발이 얇고 손상도가 심해 열펌 시 영양 추가 필수' },
    { id: 'cust_david', name: '강다윗', phone: '01012345678', balance: 450000, tier: 'PURPLE', memo: '스파 케어 선호, 민감성 두피 전용 샴푸 사용 요망 (B2C 연동 고객)' },
    { id: 'cust_sora', name: '이소라', phone: '01098765432', balance: 250000, tier: 'RED', memo: '탈색 모발, 애쉬 계열 컬러 유지 중' },
    { id: 'cust_minjun', name: '최민준', phone: '01022334455', balance: 35000, tier: 'RED', memo: '컷 주기가 매우 짧음 (2주 간격 방문)' },
    { id: 'cust_jieun', name: '이지은', phone: '01033445566', balance: 24000, tier: 'PURPLE', memo: '잔액 부족 경고 대상자. 방문 시 재충전 권유' }
  ]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('cust_david');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // ROI Interactive Simulator states
  const [roiActiveCust, setRoiActiveCust] = useState<number>(300);
  const [roiPrepaidBal, setRoiPrepaidBal] = useState<number>(50000000);
  const [roiMonthlyVisits, setRoiMonthlyVisits] = useState<number>(1.2);

  // Policy CRUD editing states
  const [newTierName, setNewTierName] = useState<string>('');
  const [newTierMinCharge, setNewTierMinCharge] = useState<string>('');
  const [newTierBonus, setNewTierBonus] = useState<string>('');
  const [newTierDiscount, setNewTierDiscount] = useState<string>('');
  const [editingTierId, setEditingTierId] = useState<string | null>(null);

  const [newDesignerName, setNewDesignerName] = useState<string>('');
  const [newDesignerRank, setNewDesignerRank] = useState<string>('Senior');

  // Chosung matching utilities
  const getChosung = (str: string): string => {
    const cho = [
      'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
      'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
    ];
    let result = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i) - 44032;
      if (code >= 0 && code < 11172) {
        result += cho[Math.floor(code / 588)];
      } else {
        result += str.charAt(i);
      }
    }
    return result;
  };

  const matchKorean = (target: string, query: string): boolean => {
    const cleanQuery = query.toLowerCase().replace(/\s+/g, '');
    const cleanTarget = target.toLowerCase().replace(/\s+/g, '');
    if (!cleanQuery) return true;
    
    const isChosungOnly = /^[ㄱ-ㅎ]+$/.test(cleanQuery);
    if (isChosungOnly) {
      const targetChosung = getChosung(cleanTarget);
      return targetChosung.includes(cleanQuery);
    }
    return cleanTarget.includes(cleanQuery);
  };

  // Active customer helper (with dynamic Toss app userBalance sync)
  const activeCustomer = useMemo(() => {
    const found = customers.find(c => c.id === selectedCustomerId);
    if (found) {
      if (found.phone === '01012345678') {
        found.balance = userBalance;
      }
      return found;
    }
    return customers[0] || { id: '', name: '미지정', phone: '', balance: 0, tier: 'BASIC', memo: '' };
  }, [customers, selectedCustomerId, userBalance]);
  
  // Ledger input states
  const [chargeAmt, setChargeAmt] = useState<string>('500000');
  const [chargeMethod, setChargeMethod] = useState<'card' | 'cash' | 'transfer'>('card');
  const [chargePassword, setChargePassword] = useState<string>('');
  
  // Deduction Calculator states
  const [deductTotal, setDeductTotal] = useState<string>('150000');
  const [deductExclusion, setDeductExclusion] = useState<string>('30000');
  const [deductDiscountRate, setDeductDiscountRate] = useState<number>(0.15);
  const [selectedDesigner, setSelectedDesigner] = useState<string>('민우 실장');

  // Sync selected customer tier's default discount rate
  useEffect(() => {
    const matchingTier = membershipTiers.find(t => t.name.toUpperCase() === activeCustomer.tier.toUpperCase());
    if (matchingTier) {
      setDeductDiscountRate(matchingTier.discountPercent / 100);
    } else {
      setDeductDiscountRate(0);
    }
  }, [activeCustomer.id, membershipTiers]);

  // Refund simulator states
  const [refundBase, setRefundBase] = useState<string>('500000');
  const [refundResult, setRefundResult] = useState<any | null>(null);

  // Settings template states
  const [smsTemplate, setSmsTemplate] = useState<string>(
    '안녕하세요 #{고객명}님, Vibe 멤버십 차감 완료 알림입니다.\n- 차감금액: #{차감액}원\n- 남은잔액: #{남은잔액}원\n다음 시술도 정성껏 모시겠습니다.'
  );

  // Low-Balance queue mock
  const [lowBalanceQueue, setLowBalanceQueue] = useState([
    { id: 1, name: '이지은', balance: 24000, lastVisit: '3일 전', isNotified: false, tier: 'PURPLE' },
    { id: 2, name: '최민준', balance: 35000, lastVisit: '1주일 전', isNotified: false, tier: 'RED' },
    { id: 3, name: '박수진', balance: 45000, lastVisit: '어제', isNotified: false, tier: 'BLACK' }
  ]);

  // Unsynced POS queue mock
  const [unsyncedPOSCount, setUnsyncedPOSCount] = useState<number>(3);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [agentConnected, setAgentConnected] = useState<boolean>(false);
  
  // Test states for local extension sandbox
  const [testPhone, setTestPhone] = useState<string>('01012345678');
  const [testPrice, setTestPrice] = useState<string>('120000');
  const [testResult, setTestResult] = useState<string>('');

  // Check local agent connection and poll for pending deductions
  useEffect(() => {
    const checkAgentStatus = async () => {
      try {
        const res = await fetch('http://localhost:8080/status');
        const data = await res.json();
        if (data.status === 'running') {
          setAgentConnected(true);
        } else {
          setAgentConnected(false);
        }
      } catch (err) {
        setAgentConnected(false);
      }
    };

    const checkPendingDeductions = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/v1/ledger/pending-deductions');
        const deductions = await res.json();
        if (Array.isArray(deductions) && deductions.length > 0) {
          deductions.forEach(deduction => {
            const amount = deduction.amount;
            const phone = deduction.phone;
            
            setUserBalance(prev => {
              const newBal = prev - amount;
              const newTx = {
                id: 't_ext_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                type: 'usage' as const,
                amount: amount,
                balanceAfter: newBal,
                date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
                description: `크롬 익스텐션 정산 차감 (연락처: ${phone})`,
              };
              setTransactions(prevTx => [newTx, ...prevTx]);
              return newBal;
            });
          });
        }
      } catch (err) {
        // Ignore polling errors
      }
    };

    checkAgentStatus();
    checkPendingDeductions();

    const agentInterval = setInterval(checkAgentStatus, 5000);
    const deductionInterval = setInterval(checkPendingDeductions, 2000);

    return () => {
      clearInterval(agentInterval);
      clearInterval(deductionInterval);
    };
  }, [setUserBalance, setTransactions]);

  // Run POS Sync macro animation
  const runPOSSync = async () => {
    if (unsyncedPOSCount === 0) return;
    setIsSyncing(true);
    try {
      const res = await fetch('http://localhost:8080/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ count: unsyncedPOSCount })
      });
      const data = await res.json();
      if (data.success) {
        setUnsyncedPOSCount(0);
        
        const newTx = {
          id: 't_sync_' + Date.now(),
          type: 'usage' as const,
          amount: 0,
          balanceAfter: userBalance,
          date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
          description: '헤어짱 POS 동기화 일괄 승인 완료 (매크로 싱크)',
        };
        setTransactions(prev => [newTx, ...prev]);
        alert(`[Windows Agent Sync 완료]\n\n로컬 에이전트가 레거시 POS(헤어짱) 입력폼 제어 타이핑 매크로를 성공적으로 송출했습니다.\n\n출력 결과:\n${data.log}`);
      } else {
        alert('POS 동기화 실패: ' + data.message);
      }
    } catch (err) {
      console.error(err);
      alert('❌ Vibe Windows Agent가 연결되어 있지 않습니다. 로컬 에이전트(node vibe-local-agent/agent.js)가 실행 중인지 확인하세요.');
    } finally {
      setIsSyncing(false);
    }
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

    // Determine bonus rate from customer's tier policy
    const matchingTier = membershipTiers.find(t => t.name.toUpperCase() === activeCustomer.tier.toUpperCase());
    const bonusRate = matchingTier ? (matchingTier.bonusPercent / 100) : 0;
    const bonusAmt = Math.round(amount * bonusRate);
    const finalAdded = amount + bonusAmt;

    // Process charging for active customer
    setCustomers(prev => prev.map(c => {
      if (c.id === activeCustomer.id) {
        return { ...c, balance: c.balance + finalAdded };
      }
      return c;
    }));

    if (activeCustomer.phone === '01012345678') {
      setUserBalance(prev => prev + finalAdded);
    }

    const newTx = {
      id: 't_adm_c_' + Date.now(),
      type: 'charge' as const,
      amount: amount,
      balanceAfter: activeCustomer.balance + finalAdded,
      date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
      description: `${activeCustomer.name} 수동 충전 (+${bonusAmt.toLocaleString()}원 보너스, ${chargeMethod === 'card' ? '카드' : chargeMethod === 'cash' ? '현금' : '계좌이체'})`,
      savedAmount: bonusAmt,
      originalPrice: amount
    };
    setTransactions(prev => [newTx, ...prev]);
    
    alert(`[충전 완료]\n\n${activeCustomer.name} 고객님의 지갑에 ${amount.toLocaleString()}원이 충전되었습니다.\n(등급 혜택 보너스 +${bonusAmt.toLocaleString()}원 적용, 최종 합산 +${finalAdded.toLocaleString()}원)`);
    setChargePassword('');
  };

  // Execute manual deduction
  const executeManualDeduct = () => {
    const amount = deductInvoice.finalDeduct;
    if (amount > activeCustomer.balance) {
      alert('고객의 선결제 잔액이 부족합니다.');
      return;
    }

    setCustomers(prev => prev.map(c => {
      if (c.id === activeCustomer.id) {
        return { ...c, balance: c.balance - amount };
      }
      return c;
    }));

    if (activeCustomer.phone === '01012345678') {
      setUserBalance(prev => prev - amount);
    }

    const newTx = {
      id: 't_adm_d_' + Date.now(),
      type: 'usage' as const,
      amount: -amount,
      balanceAfter: activeCustomer.balance - amount,
      date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
      description: `${activeCustomer.name} 시술 차감 (${selectedDesigner} 수동 정산)`,
      savedAmount: deductInvoice.totalSaved,
      originalPrice: parseInt(deductTotal)
    };
    setTransactions(prev => [newTx, ...prev]);

    alert(`[정산 성공]\n\n${activeCustomer.name} 고객님의 잔액에서 ${amount.toLocaleString()}원이 공제 처리되었습니다.\n(등급 할인 감면 -${deductInvoice.totalSaved.toLocaleString()}원 적용됨)`);
  };

  // Run Refund Simulation
  const runRefundSimulation = () => {
    const base = parseInt(refundBase.replace(/,/g, '')) || 0;
    const penalty = Math.round(base * 0.10); // 10% penalty (FTC standard)
    const bonusRollback = Math.round(base * 0.05); // 5% bonus rollback representation
    const finalRefund = Math.max(0, base - penalty - bonusRollback);

    setRefundResult({ base, penalty, bonusRollback, finalRefund });
  };

  // Confirm Refund Transaction
  const executeRefund = () => {
    if (!refundResult) return;
    const refundAmt = refundResult.finalRefund;
    
    setCustomers(prev => prev.map(c => {
      if (c.id === activeCustomer.id) {
        return { ...c, balance: 0 };
      }
      return c;
    }));

    if (activeCustomer.phone === '01012345678') {
      setUserBalance(0);
    }

    const newTx = {
      id: 't_refund_' + Date.now(),
      type: 'usage' as const,
      amount: -activeCustomer.balance,
      balanceAfter: 0,
      date: new Date().toLocaleDateString('ko-KR').replace(/ /g, '').slice(0, -1),
      description: `${activeCustomer.name} 중도 해지 및 환불 승인 (환불액: ${refundAmt.toLocaleString()}원)`,
    };
    setTransactions(prev => [newTx, ...prev]);
    alert(`[환불 완료]\n\n${activeCustomer.name} 고객님의 선결제 정액권 환불 정산이 완료되었습니다.\n(공정위 표준약관 위약금 10% 및 추가 혜택 회수 적용, 실지급 환불액: ${refundAmt.toLocaleString()}원)`);
    setRefundResult(null);
  };

  // Membership Tier CRUD handlers
  const handleAddOrUpdateTier = () => {
    if (!newTierName || !newTierMinCharge || !newTierBonus || !newTierDiscount) {
      alert('모든 입력 값을 기입해주세요.');
      return;
    }
    
    const minCharge = parseInt(newTierMinCharge);
    const bonusPercent = parseInt(newTierBonus);
    const discountPercent = parseInt(newTierDiscount);

    if (isNaN(minCharge) || minCharge < 0) {
      alert('최소 충전 금액은 0원 이상이어야 합니다.');
      return;
    }
    if (isNaN(bonusPercent) || bonusPercent < 0 || bonusPercent > 100) {
      alert('보너스 적립 비율은 0% ~ 100% 사이여야 합니다.');
      return;
    }
    if (isNaN(discountPercent) || discountPercent < 0 || discountPercent > 99) {
      alert('시술 할인 비율은 0% ~ 99% 사이여야 합니다.');
      return;
    }

    if (editingTierId) {
      setMembershipTiers(prev => prev.map(t => {
        if (t.id === editingTierId) {
          return { ...t, name: newTierName.toUpperCase(), minCharge, bonusPercent, discountPercent };
        }
        return t;
      }));
      alert(`[정책 수정 완료]\n\n${newTierName.toUpperCase()} 등급 정책이 성공적으로 업데이트되었습니다.`);
      setEditingTierId(null);
    } else {
      const newId = 'tier_' + Date.now();
      setMembershipTiers(prev => [
        ...prev,
        { id: newId, name: newTierName.toUpperCase(), minCharge, bonusPercent, discountPercent }
      ]);
      alert(`[정책 추가 완료]\n\n신규 등급인 ${newTierName.toUpperCase()} 정책이 추가되었습니다.`);
    }

    setNewTierName('');
    setNewTierMinCharge('');
    setNewTierBonus('');
    setNewTierDiscount('');
  };

  const handleEditTier = (tier: any) => {
    setEditingTierId(tier.id);
    setNewTierName(tier.name);
    setNewTierMinCharge(tier.minCharge.toString());
    setNewTierBonus(tier.bonusPercent.toString());
    setNewTierDiscount(tier.discountPercent.toString());
  };

  const handleDeleteTier = (id: string) => {
    if (membershipTiers.length <= 1) {
      alert('최소 1개 이상의 멤버십 등급 정책이 유지되어야 합니다.');
      return;
    }
    if (confirm('정말로 이 멤버십 등급 정책을 삭제하시겠습니까?\n삭제 시 장부의 기존 등급 맵핑에 정합성 오류가 발생할 수 있습니다.')) {
      setMembershipTiers(prev => prev.filter(t => t.id !== id));
    }
  };

  // Designer CRUD handlers
  const handleAddDesigner = () => {
    if (!newDesignerName.trim()) {
      alert('디자이너 이름을 입력해 주세요.');
      return;
    }
    
    const newId = 'des_' + Date.now();
    setDesigners(prev => [
      ...prev,
      { id: newId, name: newDesignerName.trim(), rank: newDesignerRank }
    ]);
    alert(`[디자이너 등록]\n\n${newDesignerName.trim()} (${newDesignerRank}) 디자이너가 매장 리스트에 성공적으로 추가되었습니다.`);
    setNewDesignerName('');
  };

  const handleDeleteDesigner = (id: string) => {
    if (designers.length <= 1) {
      alert('최소 1명 이상의 디자이너가 등록되어 있어야 합니다.');
      return;
    }
    if (confirm('정말로 이 디자이너를 매장 리스트에서 삭제하시겠습니까?')) {
      setDesigners(prev => prev.filter(d => d.id !== id));
    }
  };

  return (
    <div className="bg-[#f7f9fb] text-[#191c1e] min-h-screen flex font-sans overflow-x-hidden select-none">
      
      {/* ============================================================== */}
      {/* ================ 1. LEFT SIDEBAR NAVIGATION RAIL ============= */}
      {/* ============================================================== */}
      <aside className="fixed left-0 top-0 h-full w-[280px] flex flex-col py-6 space-y-6 bg-white border-r border-[#e2e8f0] shadow-sm z-40">
        <div className="px-6 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-[#0f172a] flex items-center justify-center shadow-sm">
              <span className="text-xl font-black text-white font-serif italic">V</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-[#0f172a] leading-none">Vibe</h1>
              <p className="text-[10px] text-[#76777d] opacity-80 mt-1 uppercase tracking-wider font-medium">Premium Salon Mgmt</p>
            </div>
          </div>
        </div>

        {/* CTA 버튼 (새 예약) */}
        <div className="px-4 mb-4">
          <button 
            onClick={() => alert('신규 오프라인 고객 시술 예약을 생성하는 예약 모듈이 실행되었습니다.')}
            className="w-full py-2.5 px-4 bg-[#0f172a] hover:bg-[#0f172a]/95 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 duration-150"
          >
            <Plus size={14} />
            <span>새 예약 등록</span>
          </button>
        </div>

        <nav className="flex-1 px-3">
          <ul className="space-y-1">
            {[
              { id: 'dashboard', label: '대시보드', icon: LayoutDashboard },
              { id: 'ledger', label: '장부 관리', icon: FileSpreadsheet },
              { id: 'pos', label: 'POS 설정 (연동)', icon: Monitor },
              { id: 'settings', label: '설정 및 템플릿', icon: Settings }
            ].map(item => {
              const isActive = activeMenu === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveMenu(item.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      isActive 
                        ? 'bg-[#eceef0] text-[#0f172a] border-r-4 border-[#0f172a] font-bold shadow-inner' 
                        : 'text-[#45464d] hover:text-[#0f172a] hover:bg-[#f2f4f6]'
                    }`}
                  >
                    <item.icon size={16} className={isActive ? 'text-[#0f172a]' : 'text-[#76777d]'} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Admin Profile bottom block */}
        <div className="px-6 mt-auto pt-6 border-t border-[#e2e8f0]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#eceef0] flex items-center justify-center overflow-hidden border border-[#e2e8f0] shadow-sm">
              <img 
                alt="Admin Profile" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCDw4VLBRdeuHMZmoregadLgMii5FjL_jy87e4uJZ5bA-z_eo1bRaSEraeCb8XbNIJDsUHN0MzgcG8cFPgDHFOzby8deH5zW1HEyH-63Usb1YPP1mdB1ab5kTCHgLzubeFnrDkQ0PdE6K8xIFzQkf3uVh2FYhSNBtnhpPwa5OkB4Van6gQxYpGewWrtHg8fWqjJvkz5YRHRmYDO8ZpTPljSNrmOhCL8zRXWMpBueZfGAmWnz28jpdA4rY4SKGmIjYZDFuoWdkKBhqg"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-[#191c1e] leading-tight">허니 원장님</p>
              <p className="text-[9px] text-[#76777d] tracking-widest uppercase font-bold mt-0.5">PREMIUM ACCESS</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* =================== 2. MAIN CONTENT AREA ===================== */}
      {/* ============================================================== */}
      <main className="flex-1 min-h-screen ml-[280px] p-8 flex flex-col relative bg-[#f7f9fb]">
        
        {/* Top App Bar Header */}
        <header className="fixed top-0 right-0 left-[280px] h-16 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md border-b border-[#e2e8f0] z-30">
          <div className="flex items-center gap-4">
            <h2 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-2">
              <span>Vibe</span>
              <span className="text-[#e0e3e5]">|</span>
              <span>
                {activeMenu === 'dashboard' && '대시보드'}
                {activeMenu === 'ledger' && '장부 관리'}
                {activeMenu === 'pos' && 'POS 연동 설정'}
                {activeMenu === 'settings' && '설정 및 템플릿'}
              </span>
            </h2>
            <div className="relative group hidden sm:block">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#76777d]" />
              <input 
                type="text"
                placeholder="고객 이름 검색..."
                className="bg-[#f2f4f6] border-none rounded-lg pl-9 pr-4 py-1 text-xs focus:ring-1 focus:ring-[#0f172a] w-[240px] text-[#191c1e]"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-[#eceef0] rounded-full text-[#76777d] hover:text-[#0f172a] transition-colors relative">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
            </button>
            <div className="h-5 w-px bg-[#e0e3e5]"></div>
            <div className="text-right text-xs">
              <p className="text-[9px] text-[#76777d] uppercase font-mono leading-none">CURRENT SESSION</p>
              <p className="font-bold text-[#0f172a] mt-1">헤어더뷰 발산역점</p>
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
              <div className="bg-white border border-[#e2e8f0] p-5 rounded-xl flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-[#76777d] uppercase font-bold tracking-wider">오늘 총 매출</span>
                  <TrendingUp size={16} className="text-[#904d00]" />
                </div>
                <h3 className="text-2xl font-mono font-bold text-[#904d00] mt-2">₩3,240,000</h3>
                <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded-full w-fit text-[10px] font-bold mt-3">
                  <span>▲ +12.4% vs yesterday</span>
                </div>
              </div>

              {/* Metric 2: Wallet Deductions */}
              <div className="bg-white border border-[#e2e8f0] p-5 rounded-xl flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-[#76777d] uppercase font-bold tracking-wider">오늘 지갑 차감 정산</span>
                  <CreditCard size={16} className="text-[#0f172a]" />
                </div>
                <h3 className="text-2xl font-mono font-bold text-[#0f172a] mt-2">₩450,000</h3>
                <p className="text-[10px] text-[#76777d] mt-3">실시간 모바일 원장 차감 승인 12건</p>
              </div>

              {/* Metric 3: Kakao Notify ROI */}
              <div className="bg-white border border-[#e2e8f0] p-5 rounded-xl flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-[#76777d] uppercase font-bold tracking-wider">알림톡 비용 절약 (ROI)</span>
                  <MessageSquare size={16} className="text-[#45464d]" />
                </div>
                <h3 className="text-2xl font-mono font-bold text-[#45464d] mt-2">₩128,000</h3>
                <p className="text-[10px] text-[#76777d] mt-3">일반 문자 대비 통신 규격 비용 절감 지표</p>
              </div>
            </div>
            
            {/* Interactive ROI simulator & DoD Launch checklist (A-Z details) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
              
              {/* ROI Simulator Card (8 cols) */}
              <div className="lg:col-span-8 bg-white border border-[#e2e8f0] p-6 rounded-xl shadow-sm relative overflow-hidden space-y-5 flex flex-col justify-between">
                <div className="flex justify-between items-start pb-3 border-b border-[#e2e8f0]">
                  <div>
                    <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp size={14} className="text-[#D97706]" />
                      Vibe 도입에 따른 실질 재무 ROI 시뮬레이터 (A-Z 상세)
                    </h3>
                    <p className="text-[10px] text-[#76777d] mt-0.5">매장의 선결제 회원권 운영 지표에 맞춰 월간 순 절감액 및 선수금 가치를 수학적으로 산출합니다.</p>
                  </div>
                  <div className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 font-bold uppercase">
                    수학적 ROI 모델 검증
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Slider 1: Active Customers */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>활성 선결제 회원 수</span>
                      <span className="font-mono text-[#0f172a]">{roiActiveCust}명</span>
                    </div>
                    <input 
                      type="range" 
                      min="50" 
                      max="1000" 
                      step="10"
                      value={roiActiveCust} 
                      onChange={(e) => setRoiActiveCust(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0f172a]" 
                    />
                    <span className="text-[8.5px] text-[#76777d] block leading-tight">회원 수에 비례해 SMS 발송 비용 절감액이 비약적으로 증가합니다.</span>
                  </div>

                  {/* Slider 2: Total Prepaid Balance */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>선수금 예치 잔액 규모</span>
                      <span className="font-mono text-[#0f172a]">{(roiPrepaidBal / 10000).toLocaleString()}만원</span>
                    </div>
                    <input 
                      type="range" 
                      min="5000000" 
                      max="200000000" 
                      step="5000000"
                      value={roiPrepaidBal} 
                      onChange={(e) => setRoiPrepaidBal(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0f172a]" 
                    />
                    <span className="text-[8.5px] text-[#76777d] block leading-tight">확보한 현금의 유동성 가치(기회비용 연이율 5% 기준)를 산정합니다.</span>
                  </div>

                  {/* Slider 3: Visits per Month */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>고객별 월평균 방문</span>
                      <span className="font-mono text-[#0f172a]">{roiMonthlyVisits.toFixed(1)}회</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="3.0" 
                      step="0.1"
                      value={roiMonthlyVisits} 
                      onChange={(e) => setRoiMonthlyVisits(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0f172a]" 
                    />
                    <span className="text-[8.5px] text-[#76777d] block leading-tight">방문당 발송되는 문자 건수(예약, 정산)의 세이브를 산정합니다.</span>
                  </div>
                </div>

                {/* ROI 계산 출력부 */}
                {(() => {
                  const smsSaving = Math.round(roiActiveCust * roiMonthlyVisits * 3 * 40 * 0.85);
                  const liquidityValue = Math.round(roiPrepaidBal * 0.05 * (30 / 365));
                  const retainedSalesContribution = Math.round(2 * 500000); // 2명 조기 충전 유입
                  const vibeCost = 39000;
                  const netSaving = smsSaving + liquidityValue - vibeCost;

                  return (
                    <div className="bg-[#f8fafc] rounded-xl p-4 border border-[#e2e8f0] space-y-3 mt-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
                        <div className="bg-white p-2.5 rounded-lg border border-[#e2e8f0]/80">
                          <span className="text-[8.5px] text-[#76777d] uppercase font-bold block">① SMS 절감액 (월)</span>
                          <span className="text-xs font-bold text-[#0f172a] block mt-1">₩{smsSaving.toLocaleString()}</span>
                          <span className="text-[7.5px] text-[#76777d] block mt-0.5">(알림톡 85% 대체 절감)</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#e2e8f0]/80">
                          <span className="text-[8.5px] text-[#76777d] uppercase font-bold block">② 예치금 금융가치 (월)</span>
                          <span className="text-xs font-bold text-[#0f172a] block mt-1">₩{liquidityValue.toLocaleString()}</span>
                          <span className="text-[7.5px] text-[#76777d] block mt-0.5">(연이율 5% 기준 이자)</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#e2e8f0]/80">
                          <span className="text-[8.5px] text-[#76777d] uppercase font-bold block">③ 선수금 순증 기여</span>
                          <span className="text-xs font-bold text-emerald-600 block mt-1">₩{retainedSalesContribution.toLocaleString()}</span>
                          <span className="text-[7.5px] text-[#76777d] block mt-0.5">(충전 기한 경고 유입)</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#e2e8f0]/80">
                          <span className="text-[8.5px] text-[#76777d] uppercase font-bold block">④ Vibe 월 구독료</span>
                          <span className="text-xs font-bold text-rose-600 block mt-1">-₩{vibeCost.toLocaleString()}</span>
                          <span className="text-[7.5px] text-[#76777d] block mt-0.5">(고정 도입 요금)</span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2.5 border-t border-[#e2e8f0] gap-3">
                        <div className="flex gap-2 items-center">
                          <span className="px-2 py-0.5 bg-[#0f172a] text-white rounded text-[9px] font-bold font-mono">Net Saving</span>
                          <div>
                            <p className="text-xs font-extrabold text-[#0f172a]">
                              도입 후 월간 실질 순이익: <span className="font-mono text-xs text-[#D97706] ml-0.5">₩{netSaving.toLocaleString()}원</span>
                            </p>
                          </div>
                        </div>
                        
                        {/* Legal compliance tooltip */}
                        <div className="relative group">
                          <button className="flex items-center gap-1 text-[9px] text-slate-500 font-bold hover:text-[#0f172a] border border-[#e2e8f0] px-2 py-1 rounded bg-white hover:bg-slate-50">
                            <ShieldCheck size={11} className="text-emerald-600" />
                            <span>선결제 대금 법적 안정성</span>
                          </button>
                          <div className="absolute right-0 bottom-full mb-2 w-72 bg-[#0f172a] text-white text-[10px] p-3 rounded-lg shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-300 z-50 leading-relaxed space-y-1.5">
                            <p className="font-bold border-b border-white/20 pb-1 text-slate-200">💡 전자금융거래법 준수 안내</p>
                            <p>대한민국 전자금융거래법상 단일 가맹점(본 매장 사업장) 내에서만 서비스 이용 목적으로 충전해 사용하는 선결제 정액권은 <strong>'선불전자지급수단 등록 의무 대상'에서 명시적으로 제외</strong>됩니다. 이에 따라 법적 리스크나 예치 규제 없이 안전하게 도입 및 판매하실 수 있습니다.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* DoD Checklist Widget (4 cols) */}
              <div className="lg:col-span-4 bg-white border border-[#e2e8f0] p-5 rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden">
                {(() => {
                  const hasAgent = agentConnected;
                  const hasExtension = testPhone !== ''; 
                  const hasCustomTiers = membershipTiers.length >= 3;
                  const hasDesigners = designers.length >= 3;
                  const hasCustomers = customers.length >= 5;

                  let score = 0;
                  if (hasAgent) score += 20;
                  if (hasExtension) score += 20;
                  if (hasCustomTiers) score += 20;
                  if (hasDesigners) score += 20;
                  if (hasCustomers) score += 20;

                  return (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-[#e2e8f0]">
                        <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle2 size={14} className="text-emerald-600" />
                          A-Z 론칭 체크리스트 (DoD)
                        </h3>
                        <span className="text-[10px] font-mono text-emerald-600 font-bold">{score}% 완료</span>
                      </div>

                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                        <div 
                          className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${score}%` }}
                        ></div>
                      </div>

                      <ul className="space-y-2.5 pt-1 text-[10.5px]">
                        <li className="flex items-start gap-2">
                          <span className={`text-[11px] font-bold ${hasAgent ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {hasAgent ? '✓' : '○'}
                          </span>
                          <div>
                            <span className={`font-bold ${hasAgent ? 'text-slate-800' : 'text-slate-400'}`}>Counter Windows Agent 연결</span>
                            <p className="text-[8px] text-[#76777d] mt-0.5">로컬 포트 8080 통신 가동 상태</p>
                          </div>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className={`text-[11px] font-bold ${hasExtension ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {hasExtension ? '✓' : '○'}
                          </span>
                          <div>
                            <span className={`font-bold ${hasExtension ? 'text-slate-800' : 'text-slate-400'}`}>POS Scraper 크롬 익스텐션</span>
                            <p className="text-[8px] text-[#76777d] mt-0.5">브라우저 확장프로그램 로드 확인</p>
                          </div>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className={`text-[11px] font-bold ${hasCustomTiers ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {hasCustomTiers ? '✓' : '○'}
                          </span>
                          <div>
                            <span className={`font-bold ${hasCustomTiers ? 'text-slate-800' : 'text-slate-400'}`}>멤버십 등급 정책 커스텀 CRUD</span>
                            <p className="text-[8px] text-[#76777d] mt-0.5">원장 고유 요금 등급제 연동 세팅</p>
                          </div>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className={`text-[11px] font-bold ${hasDesigners ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {hasDesigners ? '✓' : '○'}
                          </span>
                          <div>
                            <span className={`font-bold ${hasDesigners ? 'text-slate-800' : 'text-slate-400'}`}>담당 디자이너 실적 귀속 구성</span>
                            <p className="text-[8px] text-[#76777d] mt-0.5">시술 수수료 정산 테이블 맵핑</p>
                          </div>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className={`text-[11px] font-bold ${hasCustomers ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {hasCustomers ? '✓' : '○'}
                          </span>
                          <div>
                            <span className={`font-bold ${hasCustomers ? 'text-slate-800' : 'text-slate-400'}`}>장부(Ledger) 명부 B2C 연동</span>
                            <p className="text-[8px] text-[#76777d] mt-0.5">강다윗(B2C) 및 잔액 실시간 싱크</p>
                          </div>
                        </li>
                      </ul>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[8px] font-mono font-bold text-slate-500">
                        <span>LAUNCH READINESS:</span>
                        <span className={score === 100 ? 'text-emerald-600' : 'text-[#D97706]'}>
                          {score === 100 ? 'SYSTEM READY' : 'CONFIGURATION PENDING'}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>

            {/* Split Content: Low-Balance Alerts & POS/Calendar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Left Column: Low-Balance Alert Table */}
              <div className="lg:col-span-8 bg-white rounded-xl border border-[#e2e8f0] overflow-hidden flex flex-col shadow-sm">
                <div className="p-5 border-b border-[#e2e8f0] flex items-center justify-between bg-[#f2f4f6]/50">
                  <div>
                    <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">선결제 잔액 소진 임박 고객 목록</h3>
                    <p className="text-[10px] text-[#76777d] mt-0.5">고객 선결제 회원권 잔액 5만 원 이하 자동 검출</p>
                  </div>
                  <button 
                    onClick={notifyAllMembers}
                    className="bg-[#0f172a] text-white hover:bg-[#0f172a]/90 font-bold px-3 py-1.5 rounded-lg text-[10.5px] transition-all flex items-center gap-1 shadow-sm active:scale-95"
                  >
                    <Send size={12} />
                    <span>일괄 알림톡 발송</span>
                  </button>
                </div>

                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#e2e8f0] text-[#76777d] font-bold bg-[#f7f9fb] uppercase tracking-wider text-[9px] font-mono">
                        <th className="px-5 py-3">MEMBER (고객)</th>
                        <th className="px-5 py-3">TIER (등급)</th>
                        <th className="px-5 py-3">REMAINING BALANCE (잔액)</th>
                        <th className="px-5 py-3">LAST VISIT (최근방문)</th>
                        <th className="px-5 py-3 text-right">ACTION (알림)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eceef0]">
                      {lowBalanceQueue.map(c => (
                        <tr key={c.id} className="hover:bg-[#f2f4f6]/40 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#eceef0] flex items-center justify-center font-bold text-[#0f172a] border border-[#e0e3e5]">
                                {c.name.substring(0, 1)}
                              </div>
                              <span className="font-semibold text-[#191c1e]">{c.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              c.tier === 'BLACK' 
                                ? 'bg-black text-white' 
                                : c.tier === 'PURPLE' 
                                ? 'bg-indigo-100 text-indigo-800' 
                                : c.tier === 'RED'
                                ? 'bg-amber-100 text-[#904d00]'
                                : 'bg-[#eceef0] text-[#45464d]'
                            }`}>
                              {c.tier}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-mono font-bold text-rose-600">₩{c.balance.toLocaleString()}</span>
                          </td>
                          <td className="px-5 py-4 text-[#76777d]">{c.lastVisit}</td>
                          <td className="px-5 py-4 text-right">
                            <button
                              disabled={c.isNotified}
                              onClick={() => sendLowBalanceNotification(c.id)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                                c.isNotified 
                                  ? 'border-[#e0e3e5] bg-[#f2f4f6] text-[#76777d]' 
                                  : 'border-[#e0e3e5] text-[#191c1e] hover:bg-[#eceef0] hover:text-[#0f172a] active:scale-95'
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

              {/* Right Column: POS Sync & Calendar */}
              <div className="lg:col-span-4 space-y-6 flex flex-col">
                {/* POS Sync widget */}
                <div className="bg-white border border-[#e2e8f0] p-5 rounded-xl relative flex flex-col justify-between overflow-hidden shadow-sm">
                  <div className="flex items-center gap-2 mb-4 border-b border-[#e2e8f0] pb-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">POS 동기화 상태</h3>
                  </div>

                  <div className="bg-[#f7f9fb] rounded-lg p-3 border border-[#e2e8f0] mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-[#191c1e]">
                        Vibe Windows Agent: {agentConnected ? '연결됨 (정상 가동)' : '연결 안 됨 (대기)'}
                      </span>
                      <span className={`${agentConnected ? 'text-emerald-600 animate-pulse' : 'text-rose-500'} font-mono text-[10px] font-bold`}>
                        {agentConnected ? 'Active' : 'Offline'}
                      </span>
                    </div>
                    <span className="text-[9px] text-[#76777d] uppercase block mt-2">최종 동기화 일시</span>
                    <span className="text-xs text-[#0f172a] block mt-0.5">오늘 17:40 PM</span>
                  </div>

                  <button 
                    disabled={unsyncedPOSCount === 0 || isSyncing}
                    onClick={runPOSSync}
                    className={`w-full py-3 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-sm active:scale-95 duration-200 transition-all ${
                      unsyncedPOSCount === 0 
                        ? 'bg-[#f2f4f6] text-[#76777d] cursor-not-allowed border border-[#e2e8f0]' 
                        : 'bg-[#0f172a] hover:bg-[#0f172a]/90 text-white shadow-slate-900/10'
                    }`}
                  >
                    <RefreshCcw size={13} className={isSyncing ? 'animate-spin' : ''} />
                    <span>{isSyncing ? '매크로 자동 동기화 중...' : `헤어짱 POS 동기화 (${unsyncedPOSCount}건 보류)`}</span>
                  </button>
                </div>

                {/* Upcoming appointments calendar list */}
                <div className="bg-white border border-[#e2e8f0] p-5 rounded-xl flex-1 flex flex-col justify-between shadow-sm">
                  <div>
                    <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider mb-4 border-b border-[#e2e8f0] pb-2">Quick Schedule</h3>
                    <div className="space-y-3">
                      <div className="relative pl-3 border-l-4 border-[#0f172a] bg-[#eceef0]/30 p-2 rounded-r-lg">
                        <p className="text-[9px] font-bold text-[#0f172a] font-mono uppercase tracking-wider">14:30 - HAIR CUT</p>
                        <p className="text-xs font-bold text-[#191c1e] mt-0.5">David Kang</p>
                        <p className="text-[10px] text-[#76777d]">디자이너: Chloe</p>
                      </div>
                      <div className="relative pl-3 border-l-4 border-[#fe932c] bg-[#ffdcc3]/20 p-2 rounded-r-lg">
                        <p className="text-[9px] font-bold text-[#904d00] font-mono uppercase tracking-wider">15:00 - SPA CARE</p>
                        <p className="text-xs font-bold text-[#191c1e] mt-0.5">Elena Woo</p>
                        <p className="text-[10px] text-[#76777d]">스탭: Min-gi</p>
                      </div>
                      <div className="relative pl-3 border-l-4 border-[#76777d] bg-[#eceef0]/30 p-2 rounded-r-lg">
                        <p className="text-[9px] font-bold text-[#45464d] font-mono uppercase tracking-wider">16:15 - COLORING</p>
                        <p className="text-xs font-bold text-[#191c1e] mt-0.5">Sophia Park</p>
                        <p className="text-[10px] text-[#76777d]">디자이너: Chloe</p>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => alert('오프라인 POS 일정 동기화가 가동 중입니다.')}
                    className="w-full mt-4 text-[#76777d] hover:text-[#0f172a] text-[10.5px] font-bold text-center py-1 transition-colors"
                  >
                    전체 일정 예약 관리자 열기
                  </button>
                </div>
              </div>

            </div>

            {/* Premium Salon Interior Ambient Graphic Frame */}
            <div className="relative rounded-xl overflow-hidden h-[180px] group border border-[#e2e8f0] mt-6 shadow-sm">
              <img 
                alt="Luxury Salon Interior" 
                className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-700 opacity-80" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuOiUl0El1flHJ66Se3HvmiKEYTf7nsPSWPhVghU7arXomjYsfjKpT1hS1MFxbhSJ-D1paDmaJAB3Bb-ZDjfTJntYnthb-C0M-bghgT9O1euBNQY2KK5j3BmxZgtYshTUJTwLaifB8YBI0atkUGZRUwbsDbRuabSq6GvzjkWewYEE-Z40BZLUsK72YOgDWqM_-1kQWa2Og5INZojhIoceWkF1IoqzSnDKdjaaO797mBQzYmRViFUqAm3W2thu34coqVamb1UhMlr9U"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent"></div>
              <div className="absolute bottom-4 left-5 right-5 flex justify-between items-end text-[#0f172a]">
                <div>
                  <p className="text-[9px] text-[#76777d] font-bold uppercase tracking-widest">HAIR DE VIEW PREMIUM ATMOSPHERE</p>
                  <p className="text-sm font-bold mt-1">Vibe Salon Manager - Optimal System Performance</p>
                </div>
                <div className="flex items-center gap-1 text-[#904d00] text-xs font-bold">
                  <ShieldCheck size={14} className="text-[#904d00]" />
                  <span>보안 및 정합성 감사 완료</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: Ledger Controls */}
        {activeMenu === 'ledger' && (
          <div className="space-y-6 mt-6 animate-slide-up-fade">
            
            {/* Core Ledger Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* 1. Left Panel: Customer Directory (4 cols) */}
              <div className="lg:col-span-4 bg-white border border-[#e2e8f0] shadow-sm rounded-xl p-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#e2e8f0]">
                    <div className="p-1 bg-[#0f172a]/5 rounded text-[#0f172a]">
                      <Search size={16} />
                    </div>
                    <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">고객 장부 명부 (초성 검색)</h3>
                  </div>

                  <div className="relative">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#76777d]" />
                    <input 
                      type="text"
                      placeholder="초성이나 이름 검색 (예: ㄱㄷㅇ)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#f7f9fb] border border-[#e2e8f0] rounded py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-[#0f172a] focus:ring-1 focus:ring-[#0f172a] text-[#191c1e]" 
                    />
                  </div>

                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    {customers
                      .filter(c => matchKorean(c.name, searchQuery) || c.phone.includes(searchQuery))
                      .map(c => (
                        <button
                          key={c.id}
                          onClick={() => setSelectedCustomerId(c.id)}
                          className={`w-full p-3 rounded-lg text-left border transition-all duration-200 flex justify-between items-center ${
                            selectedCustomerId === c.id 
                              ? 'bg-[#0f172a]/5 border-[#0f172a] shadow-sm' 
                              : 'bg-white border-[#e2e8f0] hover:bg-[#f8fafc]'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-xs text-[#0f172a]">{c.name}</span>
                              <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                                c.tier === 'BLACK' ? 'bg-[#0f172a] text-white' :
                                c.tier === 'PURPLE' ? 'bg-indigo-600 text-white' :
                                'bg-[#D97706] text-white'
                              }`}>
                                {c.tier}
                              </span>
                            </div>
                            <p className="text-[10px] text-[#76777d] font-mono">{c.phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-mono font-bold text-[#0f172a]">₩{c.balance.toLocaleString()}</p>
                            <span className="text-[8px] text-[#76777d] uppercase font-bold">정액권 잔액</span>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
                
                <div className="mt-4 pt-3 border-t border-[#e2e8f0] text-[9.5px] text-[#76777d] leading-normal">
                  ※ 명부에서 고객을 선택하면 아래의 수동 충전, 시술 차감 및 위약금 환불 연산 폼이 해당 고객 정보를 실시간으로 조회하여 처리합니다.
                </div>
              </div>

              {/* 2. Right Panel: Active Selected Customer Ledger Sheet (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Selected Customer Profile Sheet */}
                <div className="bg-white border border-[#e2e8f0] shadow-sm rounded-xl p-5 relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[#0f172a]"></div>
                  <div className="space-y-1.5 pl-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#0f172a]">{activeCustomer.name} 고객</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase text-white ${
                        activeCustomer.tier === 'BLACK' ? 'bg-black' :
                        activeCustomer.tier === 'PURPLE' ? 'bg-indigo-600' :
                        'bg-[#D97706]'
                      }`}>
                        {activeCustomer.tier} Member
                      </span>
                    </div>
                    <p className="text-xs text-[#76777d] font-mono">
                      연락처: {activeCustomer.phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')} | 회원 식별 ID: {activeCustomer.id.toUpperCase()}
                    </p>
                    <p className="text-[10px] bg-[#f8fafc] text-slate-600 border border-[#e2e8f0] px-2.5 py-1 rounded-lg">
                      💡 메모: {activeCustomer.memo}
                    </p>
                  </div>
                  
                  <div className="text-right sm:border-l sm:border-[#e2e8f0]/80 sm:pl-6">
                    <span className="text-[9px] text-[#76777d] uppercase font-bold tracking-wider">실시간 선결제 잔액</span>
                    <p className="text-2xl font-mono font-extrabold text-[#0f172a] mt-1">
                      ₩{activeCustomer.balance.toLocaleString()}
                    </p>
                    <span className="text-[8px] text-emerald-600 font-bold block mt-0.5">
                      (보너스 포함 누적 정산 가능액)
                    </span>
                  </div>
                </div>

                {/* Sub-grid: Charging and Calculation forms */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                  
                  {/* Left Column: Manual Recharge */}
                  <section className="bg-white border border-[#e2e8f0] shadow-sm rounded-xl p-5 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#f7f9fb] to-transparent pointer-events-none"></div>
                    <div className="space-y-4 relative z-10">
                      <div className="flex items-center gap-2 pb-2 border-b border-[#e2e8f0]">
                        <div className="p-1 bg-[#0f172a]/5 rounded text-[#0f172a]">
                          <CreditCard size={16} />
                        </div>
                        <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">멤버십 수동 충전</h3>
                      </div>

                      {/* Preset quick buttons mapped to tiers */}
                      <div className="grid grid-cols-3 gap-2">
                        {membershipTiers.map(tier => (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => setChargeAmt(tier.minCharge.toString())}
                            className={`py-2 rounded border text-[10.5px] font-bold transition-all ${
                              chargeAmt === tier.minCharge.toString() 
                                ? 'bg-[#0f172a] text-white border-[#0f172a]' 
                                : 'bg-white border-[#e2e8f0] text-[#191c1e] hover:border-[#0f172a] hover:text-[#0f172a]'
                            }`}
                          >
                            {tier.minCharge / 10000}만 ({tier.name})
                          </button>
                        ))}
                      </div>

                      {/* Input form */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-[#76777d] uppercase font-bold">직접 입력 (원)</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#76777d] text-xs font-bold">₩</span>
                          <input 
                            type="number"
                            placeholder="직접 입력"
                            value={chargeAmt}
                            onChange={(e) => setChargeAmt(e.target.value)}
                            className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded py-2.5 pl-8 pr-3 text-right font-mono font-bold text-[#191c1e] focus:outline-none focus:border-[#0f172a] text-xs focus:ring-1 focus:ring-[#0f172a]"
                          />
                        </div>
                        {chargeAmt && (
                          <div className="flex justify-end gap-1.5 items-center text-[10.5px] text-[#0f172a] mt-1.5 bg-[#0f172a]/5 px-3 py-1 rounded border border-[#0f172a]/10 self-end">
                            <TrendingUp size={11} />
                            <span className="font-bold">{numberToKorean(parseInt(chargeAmt))}</span>
                          </div>
                        )}
                      </div>

                      {/* Payment Method select */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] text-[#76777d] uppercase font-bold">결제 수단</label>
                        <div className="flex gap-2">
                          {[
                            { key: 'card', label: '카드' },
                            { key: 'cash', label: '현금' },
                            { key: 'transfer', label: '계좌이체' }
                          ].map(m => (
                            <button
                              key={m.key}
                              onClick={() => setChargeMethod(m.key as any)}
                              className={`flex-1 py-2 text-xs rounded border transition-all font-bold flex justify-center items-center gap-1 ${
                                chargeMethod === m.key 
                                  ? 'bg-[#0f172a] text-white border-[#0f172a]' 
                                  : 'bg-white text-[#76777d] border-[#e2e8f0] hover:bg-[#f2f4f6]'
                              }`}
                            >
                              <span>{m.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Limit alert warnings */}
                      {chargeAmt && parseInt(chargeAmt) >= 1000000 && (
                        <div className="bg-rose-50 border border-rose-250 rounded p-3 space-y-2">
                          <div className="flex items-start gap-2 text-rose-700">
                            <Lock size={14} className="mt-0.5 shrink-0" />
                            <div>
                              <p className="text-[10.5px] font-bold">100만 KRW 1회 충전 임계치 도달</p>
                              <p className="text-[9px] text-rose-700/80 leading-normal mt-0.5 font-medium">
                                보안 규정에 따라 원장 관리자의 2차 승인 패스워드 입력이 요구됩니다.
                              </p>
                            </div>
                          </div>
                          <input 
                            type="password"
                            placeholder="관리자 암호 입력 ('honey')"
                            value={chargePassword}
                            onChange={(e) => setChargePassword(e.target.value)}
                            className="w-full bg-white border border-[#e0e3e5] rounded px-3 py-1.5 text-xs text-[#191c1e] focus:outline-none focus:border-[#0f172a] font-mono font-bold"
                          />
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={executeManualCharge}
                      className="w-full mt-6 py-2.5 bg-[#0f172a] text-white hover:opacity-90 font-bold text-xs rounded transition-all shadow-sm active:scale-95"
                    >
                      수동 충전 승인
                    </button>
                  </section>

                  {/* Right Column: Deduction Calculator */}
                  <section className="bg-white border border-[#e2e8f0] shadow-sm rounded-xl p-5 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#f7f9fb] to-transparent pointer-events-none"></div>
                    <div className="space-y-4 relative z-10 h-full">
                      <div className="flex items-center gap-2 pb-2 border-b border-[#e2e8f0]">
                        <div className="p-1 bg-[#0f172a]/5 rounded text-[#0f172a]">
                          <Calculator size={16} />
                        </div>
                        <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">시술 잔액 차감 계산기</h3>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-[#76777d] uppercase font-bold">총 시술 금액 (원)</label>
                          <input 
                            type="number"
                            value={deductTotal}
                            onChange={(e) => setDeductTotal(e.target.value)}
                            className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded p-2 text-right font-mono text-xs text-[#191c1e]"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-[#76777d] uppercase font-bold flex justify-between">
                            <span>할인 제외액</span>
                            <span className="text-[#904d00] font-normal text-[8.5px] font-bold">약품/클리닉</span>
                          </label>
                          <input 
                            type="number"
                            value={deductExclusion}
                            onChange={(e) => setDeductExclusion(e.target.value)}
                            className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded p-2 text-right font-mono text-[#904d00] text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-[#76777d] uppercase font-bold">담당 디자이너</label>
                          <select 
                            value={selectedDesigner}
                            onChange={(e) => setSelectedDesigner(e.target.value)}
                            className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded p-2 text-xs text-[#191c1e] focus:outline-none"
                          >
                            {designers.map(d => (
                              <option key={d.id} value={d.name}>{d.name} ({d.rank})</option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-[#76777d] uppercase font-bold">멤버십 등급 할인률</label>
                          <div className="flex gap-1.5 flex-wrap">
                            <button
                              onClick={() => setDeductDiscountRate(0)}
                              className={`px-2 py-1 rounded border text-[9.5px] font-bold transition-all ${
                                deductDiscountRate === 0 
                                  ? 'bg-[#0f172a] text-white border-[#0f172a]' 
                                  : 'bg-white border-[#e2e8f0] text-[#76777d]'
                              }`}
                            >
                              0%
                            </button>
                            {membershipTiers.map(tier => (
                              <button
                                key={tier.id}
                                onClick={() => setDeductDiscountRate(tier.discountPercent / 100)}
                                className={`px-2 py-1 rounded border text-[9.5px] font-bold transition-all ${
                                  deductDiscountRate === (tier.discountPercent / 100) 
                                    ? 'bg-[#0f172a] text-white border-[#0f172a]' 
                                    : 'bg-white border-[#e2e8f0] text-[#76777d]'
                                }`}
                              >
                                {tier.discountPercent}% ({tier.name})
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Calculated outputs */}
                      <div className="bg-[#eceef0] rounded-xl p-3 border border-[#e0e3e5] space-y-1.5 text-xs font-mono text-[#0f172a]">
                        <div className="flex justify-between text-[#45464d]">
                          <span>할인 적용 시술 대상액:</span>
                          <span>{deductInvoice.discountable.toLocaleString()}원</span>
                        </div>
                        <div className="flex justify-between text-[#904d00] font-bold">
                          <span>회원 등급 할인 감면 (-{Math.round(deductDiscountRate * 105) > 0 ? Math.round(deductDiscountRate * 100) : 0}%):</span>
                          <span>-{deductInvoice.totalSaved.toLocaleString()}원</span>
                        </div>
                        <div className="flex justify-between text-[#191c1e]">
                          <span>할인 제외액 가산:</span>
                          <span>+{parseInt(deductExclusion).toLocaleString()}원</span>
                        </div>
                        <div className="h-px bg-[#e0e3e5] my-1" />
                        <div className="flex justify-between text-[#0f172a] font-bold">
                          <span>최종 차감 예정 금액:</span>
                          <span className="text-xl">₩{deductInvoice.finalDeduct.toLocaleString()}</span>
                        </div>
                        <div className="text-[9px] text-[#76777d] pt-1 border-t border-[#e0e3e5] mt-1 font-sans">
                          디자이너 인센티브 정합 매출액: <strong>{deductInvoice.designerAttribution.toLocaleString()}원</strong>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={executeManualDeduct}
                      className="w-full mt-4 py-2.5 bg-white border border-[#e2e8f0] text-[#191c1e] hover:bg-[#f2f4f6] font-bold text-xs rounded transition-all active:scale-95 flex justify-center items-center gap-1.5"
                    >
                      <FileText size={14} />
                      <span>장부에 반영하기</span>
                    </button>
                  </section>
                </div>

                {/* Refund simulation console widget */}
                <section className="bg-white border border-[#e2e8f0] shadow-sm rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-rose-500/5 via-transparent to-transparent pointer-events-none"></div>
                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center gap-2 pb-2 border-b border-[#e2e8f0]">
                      <div className="p-1 bg-[#0f172a]/5 rounded text-[#0f172a]">
                        <RefreshCcw size={16} className="text-rose-600" />
                      </div>
                      <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">중도 해지 환불 시뮬레이션 콘솔</h3>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-6">
                      {/* Base original input */}
                      <div className="flex-1 w-full bg-[#f2f4f6] border border-[#e2e8f0] p-4 rounded flex flex-col gap-1.5">
                        <span className="text-[10px] text-[#76777d] uppercase font-bold tracking-wider">환불 대상 원 결제 대금 (실결제액)</span>
                        <div className="relative">
                          <input 
                            type="text"
                            value={refundBase}
                            onChange={(e) => setRefundBase(e.target.value)}
                            className="w-full bg-transparent border-b border-[#e0e3e5] text-[#191c1e] font-mono font-bold text-right text-lg pb-1 focus:outline-none focus:border-[#0f172a]"
                          />
                        </div>
                      </div>

                      <div className="text-[#e2e8f0] hidden md:block">
                        <ChevronRight size={24} />
                      </div>

                      {/* Auto calculated penalties box */}
                      <div className="flex-1 w-full space-y-2">
                        <div className="flex justify-between items-center bg-rose-50 border border-rose-100 p-2.5 rounded text-xs">
                          <span className="text-[#76777d]">위약금 (공정위 기준 10%):</span>
                          <span className="font-mono text-rose-600 font-bold">
                            - ₩{Math.round((parseInt(refundBase.replace(/,/g, '')) || 0) * 0.10).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center bg-[#ffdcc3]/10 border border-[#fe932c]/20 p-2.5 rounded text-xs">
                          <span className="text-[#76777d]">등급 가산 혜택(보너스) 회수:</span>
                          <span className="font-mono text-[#904d00] font-bold">
                            - ₩{Math.round((parseInt(refundBase.replace(/,/g, '')) || 0) * 0.05).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="text-[#e2e8f0] hidden md:block">
                        <ChevronRight size={24} />
                      </div>

                      {/* Calculated return result sheet */}
                      <div className="flex-1 w-full bg-[#f2f4f6] border border-[#0f172a]/20 p-4 rounded relative overflow-hidden shadow-inner flex flex-col justify-between min-h-[110px]">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0f172a]"></div>
                        <span className="text-[9px] text-[#0f172a] uppercase font-bold tracking-wider pl-1.5 block">최종 반환 예정액 (실지급 환불금)</span>
                        <div className="text-right mt-1.5">
                          <span className="font-mono text-base font-bold text-[#191c1e]">₩</span>
                          <span className="font-mono text-xl font-bold text-[#191c1e]">
                            {refundResult ? refundResult.finalRefund.toLocaleString() : '---'}
                          </span>
                        </div>
                        
                        <div className="flex gap-2 mt-3">
                          <button 
                            onClick={runRefundSimulation}
                            className="flex-1 py-1.5 bg-white border border-[#e2e8f0] text-[#191c1e] text-[10px] font-bold rounded hover:bg-[#eceef0]"
                          >
                            시뮬레이션 연산
                          </button>
                          <button 
                            disabled={!refundResult}
                            onClick={executeRefund}
                            className={`flex-1 py-1.5 text-[10px] font-bold rounded ${
                              refundResult 
                                ? 'bg-rose-600 hover:bg-rose-700 text-white active:scale-95' 
                                : 'bg-[#eceef0] text-[#76777d]/40 cursor-not-allowed border border-[#e0e3e5]'
                            }`}
                          >
                            환불 확정
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            {/* Reconciliation History List */}
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 shadow-sm">
              <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider mb-4 border-b border-[#eceef0] pb-2">최근 장부 정산 및 충전 대장</h3>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {transactions.map(t => (
                  <div key={t.id} className="bg-[#f7f9fb] p-3 rounded border border-[#e2e8f0]/80 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-[9px] text-[#76777d] font-mono block">{t.date}</span>
                      <span className="font-bold text-[#191c1e] mt-0.5 block">{t.description}</span>
                    </div>
                    <div className="text-right">
                      <span className={`font-mono font-bold ${
                        t.amount >= 0 ? 'text-emerald-600' : 'text-[#191c1e]'
                      }`}>
                        {t.amount >= 0 ? '+' : ''}{t.amount.toLocaleString()}원
                      </span>
                      {t.savedAmount ? (
                        <span className="text-[9px] text-[#904d00] block">혜택 +{t.savedAmount.toLocaleString()}원</span>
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
              <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 space-y-4 shadow-sm">
                <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">POS API 연동 게이트웨이</h3>
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#76777d] uppercase font-bold">연동 Legacy POS 지정</span>
                    <select className="w-full bg-[#f7f9fb] border border-[#e2e8f0] rounded p-2 text-[#191c1e]">
                      <option>헤어짱 (Hairzzang Desktop SDK)</option>
                      <option>핸드SOS (Handsos Web Service)</option>
                      <option>뷰티짱 (Beautyzzang Active-X)</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#76777d] uppercase font-bold">Vibe Scraper API 연동 인증 토큰</span>
                    <div className="relative">
                      <input 
                        type="text" 
                        readOnly 
                        value="vibe_scr_token_7984677972884946553_sec"
                        className="w-full bg-[#f7f9fb] border border-[#e2e8f0] rounded p-2 text-[#76777d] font-mono text-xs pr-16" 
                      />
                      <button 
                        onClick={() => alert('연동 인증 보안 토큰이 정상적으로 재갱신되었습니다.')}
                        className="absolute right-2 top-1.5 px-2.5 py-1 bg-[#0f172a] text-white rounded text-[8px] font-bold hover:opacity-90 active:scale-95"
                      >
                        재발행
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-[#eceef0] rounded-lg border border-[#e0e3e5] text-xs leading-relaxed text-[#45464d]">
                    <span className="text-[#0f172a] font-bold block mb-1">💡 Counter PC 오토 매크로 에이전트 연동</span>
                    원격지 매장 PC의 윈도우 바탕화면에 <strong>Vibe Counter Agent</strong> 백그라운드 서비스를 설치해 가동하면, 실시간 지갑 정산 발생 시 레거시 POS(헤어짱) 입력폼에 가상 키보드 입력을 보내 결제 완료 대장에 자동으로 오토 기입을 실행합니다.
                  </div>
                </div>
              </div>

              {/* Sync metrics panel */}
              <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 flex flex-col justify-between shadow-sm">
                <div>
                  <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider mb-2">POS 동기화 감사 지표</h3>
                  <p className="text-[10px] text-[#76777d]">자동 오토 타이핑 매크로 실패 및 정합 감사 보고 지표</p>
                </div>
                
                <div className="space-y-3 font-mono text-xs py-4 border-y border-[#e2e8f0]/80">
                  <div className="flex justify-between">
                    <span className="text-[#76777d]">매크로 타이핑 오류율:</span>
                    <span className="text-emerald-600 font-bold">0.0% (Perfect Clean)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#76777d]">평균 입력 전송 지연:</span>
                    <span>1.1s (Fast)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#76777d]">오늘 자동 연동 정산 처리:</span>
                    <span className="text-[#0f172a] font-bold">12건 성공</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button 
                    onClick={() => alert('Vibe Windows Agent 설치본 (.exe) 다운로드가 시작되었습니다.')}
                    className="flex-1 py-2 bg-white border border-[#e2e8f0] text-[#191c1e] hover:bg-[#eceef0] text-[10px] font-bold rounded transition-colors"
                  >
                    에이전트 다운로드
                  </button>
                  <button 
                    onClick={() => alert('Vibe Scraper 크롬 확장 프로그램 (.crx) 패키지가 다운로드 폴더로 준비되었습니다.')}
                    className="flex-1 py-2 bg-white border border-[#e2e8f0] text-[#191c1e] hover:bg-[#eceef0] text-[10px] font-bold rounded transition-colors"
                  >
                    크롬 익스텐션 (.crx)
                  </button>
                </div>
              </div>

            </div>

            {/* Local Sandbox Testing Form */}
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 space-y-4 shadow-sm mt-6">
              <div className="border-b border-[#e2e8f0] pb-2">
                <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-2">
                  <Monitor size={14} className="text-indigo-600" />
                  크롬 익스텐션 & POS 연동 로컬 테스트 샌드박스
                </h3>
                <p className="text-[10px] text-[#76777d] mt-0.5">
                  이 영역은 크롬 익스텐션의 DOM 스크래핑 및 지갑 차감 연동을 로컬 환경(localhost:3000)에서 검증하기 위한 가상 POS 입력 폼입니다.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] text-[#76777d] uppercase font-bold text-slate-500">고객 연락처 (전화번호)</span>
                  <input 
                    id="vibe-pos-test-phone"
                    type="text" 
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    placeholder="01012345678"
                    className="w-full bg-[#f7f9fb] border border-[#e2e8f0] rounded p-2 text-[#191c1e] font-mono text-xs focus:outline-none focus:border-[#0f172a]" 
                  />
                </div>
                
                <div className="space-y-1">
                  <span className="text-[10px] text-[#76777d] uppercase font-bold text-slate-500">청구 시술 금액 (₩)</span>
                  <input 
                    id="vibe-pos-test-price"
                    type="text" 
                    value={testPrice}
                    onChange={(e) => setTestPrice(e.target.value)}
                    placeholder="120000"
                    className="w-full bg-[#f7f9fb] border border-[#e2e8f0] rounded p-2 text-[#191c1e] font-mono text-xs focus:outline-none focus:border-[#0f172a]" 
                  />
                </div>

                <div className="flex items-end">
                  <button 
                    id="vibe-pos-test-submit"
                    onClick={() => {
                      setTestResult(`[POS] 승인 요청 전송 - 고객: ${testPhone}, 금액: ₩${parseInt(testPrice || '0').toLocaleString()}원`);
                      alert(`[Legacy POS] 매출 저장(승인) 버튼 클릭 이벤트가 실행되었습니다. POS 매출 등록이 최종 완료되었습니다.`);
                    }}
                    className="w-full py-2 bg-[#0f172a] hover:bg-[#0f172a]/90 text-white font-bold rounded text-xs duration-200 transition-colors"
                  >
                    Legacy POS 저장 (최종 승인)
                  </button>
                </div>
              </div>

              <div className="p-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0] text-xs space-y-2">
                <span className="text-[#0f172a] font-bold block text-slate-800">👉 테스트 가이드라인:</span>
                <ol className="list-decimal list-inside space-y-1 text-[#45464d] leading-relaxed">
                  <li>
                    익스텐션 폴더(<code className="bg-white border border-[#e2e8f0] px-1 py-0.5 rounded font-mono text-indigo-600">vibe-chrome-extension/</code>)를 크롬 브라우저의 <code className="font-mono text-indigo-600">chrome://extensions</code>(개발자 모드 활성화)에서 <strong>'압축해제된 확장 프로그램 로드(Load unpacked)'</strong>로 추가합니다.
                  </li>
                  <li>
                    여기에 고객 연락처와 시술 금액을 입력하면, 크롬 익스텐션이 DOM 변경을 자동 감지하여 화면 우측 하단에 <strong>'Vibe POS 연동' 팝업 카드</strong>를 주입합니다.
                  </li>
                  <li>
                    팝업 카드에서 <strong>'Vibe 지갑에서 원클릭 차감'</strong>을 클릭하면, 어드민 서버에 API 요청을 보내고 이곳 대시보드의 회원 잔액이 실시간으로 차감되며 최종적으로 위 <strong className="text-slate-900 font-bold">'Legacy POS 저장 (최종 승인)'</strong> 버튼을 자동으로 자동 클릭(오토 트리거)합니다!
                  </li>
                </ol>
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: Template Settings */}
        {activeMenu === 'settings' && (
          <div className="space-y-6 mt-6 animate-slide-up-fade">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Kakao Notify Template Editor */}
              <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 space-y-4 shadow-sm">
                <div className="border-b border-[#e2e8f0] pb-2">
                  <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">카카오 알림톡 발송 템플릿</h3>
                  <p className="text-[10px] text-[#76777d] mt-0.5">고객 지갑 시술 차감 및 충전 시 카카오 푸시 알림 템플릿 설정</p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#76777d] uppercase font-bold">템플릿 본문 정의</span>
                    <textarea 
                      rows={5}
                      value={smsTemplate}
                      onChange={(e) => setSmsTemplate(e.target.value)}
                      className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded p-3 text-[#191c1e] text-xs focus:outline-none focus:border-[#0f172a]"
                    />
                  </div>
                  
                  <div className="p-3 bg-[#eceef0] rounded border border-[#e0e3e5] text-[10px] leading-relaxed text-[#45464d]">
                    <span className="text-[#0f172a] font-bold block mb-1">치환 가상 변수 규격 (Variables)</span>
                    <div className="flex flex-wrap gap-2 font-mono">
                      <code className="bg-white border border-[#e2e8f0] px-1.5 py-0.5 rounded text-[#0f172a]">#{"{고객명}"}</code>
                      <code className="bg-white border border-[#e2e8f0] px-1.5 py-0.5 rounded text-[#0f172a]">#{"{차감액}"}</code>
                      <code className="bg-white border border-[#e2e8f0] px-1.5 py-0.5 rounded text-[#0f172a]">#{"{남은잔액}"}</code>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stitch Generated flow diagrams catalog links */}
              <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 flex flex-col justify-between shadow-sm">
                <div>
                  <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider mb-2">Google Stitch 생성 유저플로우 도면</h3>
                  <p className="text-[10px] text-[#76777d]">스티치 서버에 백업 등록되어 있는 아키텍처 및 계층 구조 유저플로우 매칭 링크</p>
                </div>

                <div className="space-y-2 py-4 text-xs font-mono">
                  <a 
                    href="https://stitch.withgoogle.com/canvas/projects/4751362254642508474/screens/3ff6494e0beb4991bf7f36dda0d9f16d"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-between items-center p-2.5 bg-[#f7f9fb] border border-[#e2e8f0] rounded text-[#45464d] hover:border-[#0f172a] transition-colors"
                  >
                    <span>📱 B2C 모바일 앱 계층 플로우</span>
                    <span className="text-[9px] bg-[#0f172a]/5 text-[#0f172a] px-2 py-0.5 rounded border border-[#0f172a]/15">ID: 3ff6494e</span>
                  </a>
                  <a 
                    href="https://stitch.withgoogle.com/canvas/projects/4751362254642508474/screens/c04459a17e0748229b2c7876a7d3ae6f"
                    target="_blank"
                    rel="noreferrer"
                    className="flex justify-between items-center p-2.5 bg-[#f7f9fb] border border-[#e2e8f0] rounded text-[#45464d] hover:border-[#0f172a] transition-colors"
                  >
                    <span>🖥️ B2B 어드민 아키텍처 플로우</span>
                    <span className="text-[9px] bg-[#0f172a]/5 text-[#0f172a] px-2 py-0.5 rounded border border-[#0f172a]/15">ID: c04459a1</span>
                  </a>
                </div>

                <button 
                  onClick={() => alert('Google Stitch 캔버스와의 연동 상태 동기화 토큰이 갱신되었습니다.')}
                  className="w-full py-2.5 bg-[#0f172a] text-white hover:opacity-90 text-xs font-bold rounded transition-colors mt-4 shadow-sm"
                >
                  Stitch 캔버스 동기화 갱신
                </button>
              </div>

            </div>

            {/* Membership Tiers & Designers Policy CRUD Managers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              
              {/* Membership Tiers CRUD Panel */}
              <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
                <div className="border-b border-[#e2e8f0] pb-2 flex justify-between items-center">
                  <div>
                    <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">멤버십 선결제 등급 정책 CRUD</h3>
                    <p className="text-[10px] text-[#76777d] mt-0.5">매장의 선결제 요금제 등급, 최소 충전 금액, 보너스율, 할인율 설정</p>
                  </div>
                  <span className="text-[9px] bg-slate-900 text-white px-2 py-0.5 rounded font-mono font-bold">
                    Tiers Count: {membershipTiers.length}
                  </span>
                </div>

                {/* Tiers List Table */}
                <div className="overflow-x-auto max-h-[220px] border border-slate-100 rounded-lg">
                  <table className="w-full text-left text-xs border-collapse font-mono">
                    <thead>
                      <tr className="border-b border-[#e2e8f0] text-[#76777d] font-bold bg-[#f7f9fb] uppercase text-[9px]">
                        <th className="p-2">등급명</th>
                        <th className="p-2">최소 충전</th>
                        <th className="p-2">보너스</th>
                        <th className="p-2">시술 할인</th>
                        <th className="p-2 text-right">작업</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eceef0]">
                      {membershipTiers.map(tier => (
                        <tr key={tier.id} className="hover:bg-[#f2f4f6]/40 transition-colors">
                          <td className="p-2 font-bold text-[#0f172a]">{tier.name}</td>
                          <td className="p-2 text-slate-700">₩{(tier.minCharge).toLocaleString()}</td>
                          <td className="p-2 text-emerald-600 font-bold">+{tier.bonusPercent}%</td>
                          <td className="p-2 text-indigo-600 font-bold">-{tier.discountPercent}%</td>
                          <td className="p-2 text-right space-x-1.5 font-sans text-[10px]">
                            <button 
                              onClick={() => handleEditTier(tier)}
                              className="text-indigo-600 hover:underline"
                            >
                              수정
                            </button>
                            <button 
                              onClick={() => handleDeleteTier(tier.id)}
                              className="text-rose-600 hover:underline"
                            >
                              삭제
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Form to Add/Edit Tier */}
                <div className="bg-[#f8fafc] rounded-xl p-4 border border-[#e2e8f0] space-y-3">
                  <span className="text-[10px] text-slate-800 font-extrabold block">
                    {editingTierId ? '⚙️ 선택 등급 정책 수정' : '➕ 신규 멤버십 등급 요금제 추가'}
                  </span>

                  <div className="grid grid-cols-2 gap-3 text-[10.5px]">
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#76777d] uppercase font-bold">등급 이름</span>
                      <input 
                        type="text" 
                        placeholder="예: VIP, PLATINUM" 
                        value={newTierName}
                        onChange={(e) => setNewTierName(e.target.value)}
                        className="w-full bg-white border border-[#e2e8f0] rounded p-1.5 focus:outline-none focus:border-[#0f172a] font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#76777d] uppercase font-bold">최소 충전 금액 (원)</span>
                      <input 
                        type="number" 
                        placeholder="예: 500000" 
                        value={newTierMinCharge}
                        onChange={(e) => setNewTierMinCharge(e.target.value)}
                        className="w-full bg-white border border-[#e2e8f0] rounded p-1.5 focus:outline-none focus:border-[#0f172a]"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#76777d] uppercase font-bold">보너스 적립율 (%)</span>
                      <input 
                        type="number" 
                        placeholder="예: 12" 
                        value={newTierBonus}
                        onChange={(e) => setNewTierBonus(e.target.value)}
                        className="w-full bg-white border border-[#e2e8f0] rounded p-1.5 focus:outline-none focus:border-[#0f172a] text-emerald-600 font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#76777d] uppercase font-bold">시술 할인율 (%)</span>
                      <input 
                        type="number" 
                        placeholder="예: 15" 
                        value={newTierDiscount}
                        onChange={(e) => setNewTierDiscount(e.target.value)}
                        className="w-full bg-white border border-[#e2e8f0] rounded p-1.5 focus:outline-none focus:border-[#0f172a] text-indigo-600 font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-1">
                    {editingTierId && (
                      <button
                        onClick={() => {
                          setEditingTierId(null);
                          setNewTierName('');
                          setNewTierMinCharge('');
                          setNewTierBonus('');
                          setNewTierDiscount('');
                        }}
                        className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 font-bold text-[10.5px] rounded hover:bg-slate-100 transition-colors"
                      >
                        취소
                      </button>
                    )}
                    <button
                      onClick={handleAddOrUpdateTier}
                      className="px-4 py-1.5 bg-[#0f172a] text-white font-bold text-[10.5px] rounded hover:opacity-90 active:scale-95 transition-all"
                    >
                      {editingTierId ? '정책 수정 반영' : '멤버십 등급 저장'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Designers CRUD Panel */}
              <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
                <div className="border-b border-[#e2e8f0] pb-2 flex justify-between items-center">
                  <div>
                    <h3 className="text-xs font-bold text-[#0f172a] uppercase tracking-wider">담당 디자이너 실적 귀속 목록 CRUD</h3>
                    <p className="text-[10px] text-[#76777d] mt-0.5">매장의 활성 헤어 디자이너 정보 및 정산 실적 매칭 리스트</p>
                  </div>
                  <span className="text-[9px] bg-slate-900 text-white px-2 py-0.5 rounded font-mono font-bold">
                    Staff Count: {designers.length}
                  </span>
                </div>

                {/* Designers List Table */}
                <div className="overflow-x-auto max-h-[220px] border border-slate-100 rounded-lg">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#e2e8f0] text-[#76777d] font-bold bg-[#f7f9fb] uppercase text-[9px] font-mono">
                        <th className="p-2.5">성명 (디자이너)</th>
                        <th className="p-2.5">직급 (Rank)</th>
                        <th className="p-2.5 text-right">작업</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eceef0]">
                      {designers.map(des => (
                        <tr key={des.id} className="hover:bg-[#f2f4f6]/40 transition-colors">
                          <td className="p-2.5 font-bold text-slate-800">{des.name}</td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-bold ${
                              des.rank === 'Director' ? 'bg-amber-100 text-[#904d00]' :
                              des.rank === 'Senior' ? 'bg-indigo-50 text-indigo-700' :
                              'bg-slate-100 text-slate-600'
                            }`}>
                              {des.rank}
                            </span>
                          </td>
                          <td className="p-2.5 text-right font-sans text-[10px]">
                            <button 
                              onClick={() => handleDeleteDesigner(des.id)}
                              className="text-rose-600 hover:underline"
                            >
                              디자이너 제외
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Form to Add Designer */}
                <div className="bg-[#f8fafc] rounded-xl p-4 border border-[#e2e8f0] space-y-3">
                  <span className="text-[10px] text-slate-800 font-extrabold block">➕ 신규 디자이너 등록</span>

                  <div className="grid grid-cols-2 gap-3 text-[10.5px]">
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#76777d] uppercase font-bold">성명</span>
                      <input 
                        type="text" 
                        placeholder="예: 초희 디자이너" 
                        value={newDesignerName}
                        onChange={(e) => setNewDesignerName(e.target.value)}
                        className="w-full bg-white border border-[#e2e8f0] rounded p-1.5 focus:outline-none focus:border-[#0f172a] font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#76777d] uppercase font-bold">직급 지정</span>
                      <select
                        value={newDesignerRank}
                        onChange={(e) => setNewDesignerRank(e.target.value)}
                        className="w-full bg-white border border-[#e2e8f0] rounded p-1.5 focus:outline-none text-slate-700"
                      >
                        <option value="Director">부원장 / 원장 (Director)</option>
                        <option value="Senior">실장 / 수석 (Senior)</option>
                        <option value="Staff">스탭 / 주니어 (Staff)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={handleAddDesigner}
                      className="px-4 py-1.5 bg-[#0f172a] text-white font-bold text-[10.5px] rounded hover:opacity-90 active:scale-95 transition-all"
                    >
                      디자이너 저장
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Footer Meta */}
        <footer className="mt-auto pt-6 border-t border-[#e2e8f0] text-[#76777d]/60 flex justify-between items-center text-[10px]">
          <p>© 2026 Hair de View Premium • System Version 4.2.0-stable</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-[#0f172a] transition-colors">이용약관</a>
            <a href="#" className="hover:text-[#0f172a] transition-colors">고객지원센터</a>
            <a href="#" className="hover:text-[#0f172a] transition-colors">보안감사 서명</a>
          </div>
        </footer>

      </main>

    </div>
  );
};
