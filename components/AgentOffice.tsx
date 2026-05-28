import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Play, Pause, RefreshCw, Layers, Database, UserCheck, 
  AlertTriangle, DollarSign, Send, ArrowRight, CheckCircle2, 
  X, Check, Calculator, Key, Terminal, Cpu, Clock, ChevronDown, Monitor
} from 'lucide-react';
import { MOCK_USER, PLANS } from '../constants';

// --- Types & Config ---
export type AgentState = 'IDLE' | 'WORKING' | 'COLLABORATING' | 'ERROR' | 'DONE';

export interface Agent {
  id: string;
  name: string;
  role: string;
  state: AgentState;
  energy: number;
  location: string;
  task: string;
  mood: string;
  exp: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  avatarColor: string;
}

// Helper to translate numbers to Korean currency texts
export const numberToKorean = (num: number): string => {
  if (isNaN(num) || num <= 0) return '';
  const units = ['', '만', '억', '조'];
  const nums = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const smallUnits = ['', '십', '백', '천'];
  
  let result = '';
  let unitIndex = 0;
  let tempNum = num;
  
  while (tempNum > 0) {
    let part = tempNum % 10000;
    tempNum = Math.floor(tempNum / 10000);
    
    if (part > 0) {
      let partResult = '';
      let temp = part;
      let smallUnitIndex = 0;
      
      while (temp > 0) {
        let digit = temp % 10;
        temp = Math.floor(temp / 10);
        
        if (digit > 0) {
          // E.g., "일십" -> "십"
          const digitStr = (digit === 1 && smallUnitIndex > 0) ? '' : nums[digit];
          partResult = digitStr + smallUnits[smallUnitIndex] + partResult;
        }
        smallUnitIndex++;
      }
      result = partResult + units[unitIndex] + ' ' + result;
    }
    unitIndex++;
  }
  return result.trim() + ' 원';
};

// Initial Agent Mock Data
const INITIAL_AGENTS: Agent[] = [
  {
    id: 'researcher',
    name: '김태영',
    role: '시장 조사 분석가 (Market Researcher)',
    state: 'IDLE',
    energy: 95,
    location: '기획실 (Planning Office)',
    task: '국내 미용실 회원권 세무 및 수동 충전 한계 분석 완료',
    mood: '집중',
    exp: '경력 3년차',
    inputTokens: 145000,
    outputTokens: 25000,
    costUsd: 2.12,
    avatarColor: 'bg-emerald-500'
  },
  {
    id: 'architect',
    name: '박성철',
    role: '기술/법률 아키텍트 (Tech & Legal Architect)',
    state: 'WORKING',
    energy: 88,
    location: '연구 데스크 (Research Desk)',
    task: '전금법 규제 우회를 위한 1:1 테넌트 격리 RLS 스키마 설계 중',
    mood: '분석 중',
    exp: '경력 6년차',
    inputTokens: 232000,
    outputTokens: 48000,
    costUsd: 3.75,
    avatarColor: 'bg-blue-500'
  },
  {
    id: 'designer',
    name: '임재원',
    role: 'UX/UI 제품 디자이너 (UX Product Designer)',
    state: 'COLLABORATING',
    energy: 100,
    location: '디자인 스튜디오 (Design Studio)',
    task: 'B2B 수동 충전 오입력(Fat-Finger) 방지 한글 실시간 번역 UI 설계 중',
    mood: '열정적',
    exp: '경력 4년차',
    inputTokens: 98000,
    outputTokens: 18000,
    costUsd: 1.48,
    avatarColor: 'bg-amber-500'
  },
  {
    id: 'auditor',
    name: '한민우',
    role: 'PRD 크리틱/감수자 (PRD Critic)',
    state: 'DONE',
    energy: 82,
    location: 'PM 룸 (PM Room)',
    task: '가상 POS 연동 시뮬레이터 연동 및 패스워크 검증 완료',
    mood: '매우 예리함',
    exp: '경력 8년차',
    inputTokens: 187000,
    outputTokens: 39000,
    costUsd: 2.98,
    avatarColor: 'bg-indigo-500'
  }
];

export const AgentOffice: React.FC = () => {
  // --- States ---
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('auditor');
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(3000); // 3 seconds per cycle
  
  // Real-time Event Log Console
  const [logs, setLogs] = useState<{ id: number; timestamp: string; content: string; type: 'info' | 'success' | 'warning' | 'error' }[]>([
    { id: 1, timestamp: '15:10:02', content: '🤖 Vibe AI 개발 본부 시뮬레이터 엔진 가동 완료.', type: 'info' },
    { id: 2, timestamp: '15:10:05', content: '🔍 김태영 에이전트: 헤어짱/핸드SOS POS 연동 불가 구조 분석 스키마 생성 완료.', type: 'success' },
    { id: 3, timestamp: '15:10:08', content: '⚖️ 박성철 에이전트: 전금법 개정안 검토 - 1:1 테넌트 귀속 구조 보증 RLS 규칙 검증 중.', type: 'warning' }
  ]);

  // Virtual POS State
  const [posTransactions, setPosTransactions] = useState<{ id: number; customer: string; type: string; amount: number; method: string; date: string; isSynced: boolean }[]>([
    { id: 101, customer: '홍길동', type: '회원권 충전', amount: 500000, method: '카드', date: '15:11:02', isSynced: true },
    { id: 102, customer: '김철수', type: '시술 차감', amount: 85000, method: 'Vibe 지갑', date: '15:12:11', isSynced: true }
  ]);
  const [posSearchPhone, setPosSearchPhone] = useState<string>('01012345678');
  const [posAutoSync, setPosAutoSync] = useState<boolean>(true);
  const [posTyping, setPosTyping] = useState<string>(''); // For simulation keyboard

  // B2B 어드민 정산 대기열 (Pending Queue)
  const [pendingQueue, setPendingQueue] = useState<{ id: number; customer: string; phone: string; type: 'charge' | 'deduct'; amount: number; detail: string; method?: string }[]>([
    { id: 501, customer: '허니님', phone: '010-9999-8888', type: 'charge', amount: 650000, detail: 'BLACK 등급 가입 충전 요청', method: 'card' },
    { id: 502, customer: '이지은', phone: '010-2222-3333', type: 'deduct', amount: 120000, detail: '컷트 + 클리닉 시술 차감 (할인 제외 포함)' }
  ]);

  // B2B Modals
  const [activeModal, setActiveModal] = useState<'charge' | 'deduct' | 'refund' | null>(null);

  // Modal Inputs & Computations
  // 1) Manual Charge Modal States
  const [chargeAmountInput, setChargeAmountInput] = useState<string>('');
  const [chargeMethod, setChargeMethod] = useState<'card' | 'cash' | 'transfer'>('card');
  const [showLimitWarning, setShowLimitWarning] = useState<boolean>(false);
  const [chargePassword, setChargePassword] = useState<string>('');

  // 2) Deduction Calculator States
  const [deductTotal, setDeductTotal] = useState<string>('150000');
  const [deductExclusion, setDeductExclusion] = useState<string>('30000'); // clinic/products
  const [discountRate, setDiscountRate] = useState<number>(0.20); // 20% (BLACK tier)
  const [selectedDesigner, setSelectedDesigner] = useState<string>('민우 실장');

  // --- Refs for Scroll ---
  const consoleBottomRef = useRef<HTMLDivElement>(null);

  // --- Selected Agent computed ---
  const selectedAgent = useMemo(() => {
    return agents.find(a => a.id === selectedAgentId) || agents[0];
  }, [agents, selectedAgentId]);

  // --- Overall Team Metrics ---
  const teamMetrics = useMemo(() => {
    const totalInput = agents.reduce((acc, a) => acc + a.inputTokens, 0);
    const totalOutput = agents.reduce((acc, a) => acc + a.outputTokens, 0);
    const totalCost = agents.reduce((acc, a) => acc + a.costUsd, 0);
    return { totalInput, totalOutput, totalCost };
  }, [agents]);

  // --- Auto-simulating Agents Loop ---
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      // Pick a random agent to change state & update logs
      const randomIndex = Math.floor(Math.random() * agents.length);
      const targetAgent = agents[randomIndex];

      const states: AgentState[] = ['IDLE', 'WORKING', 'COLLABORATING', 'ERROR', 'DONE'];
      const nextState = states[Math.floor(Math.random() * states.length)];
      
      // Select tasks matching roles
      const tasksMap: Record<string, string[]> = {
        researcher: [
          '핸드SOS POS 세무 자료 수집 중',
          '회원권 선결제 매출 유예 세무 특허 자료 분석',
          'B2B 원장 피드백 "이중 입력 해결 브릿지" 마찰도 정량 분석',
          '카카오 알림톡 vs SMS 비용 ROI 시뮬레이터 기초 데이터 리스팅 완료'
        ],
        architect: [
          'Supabase PostgreSQL 테넌트 분리 RLS 룰 성능 병목 감사 중',
          '60초 만료 보안 OTP 바코드 토큰 암호 해시 생성 스크립트 작성',
          '빌링키 자동 충전 임계치 스케줄러 멱등성(Idempotency) 토큰 설계 완료',
          '매크로 동작 중 강제 취소 시 POS 장부-지갑 원복 보상 트랜잭션 구현 중'
        ],
        designer: [
          '어드민 대기열 카드 클릭 시 POS 화면 폼 포커싱 자동 주입 UI 배치 설계',
          '한글 실시간 통화 표기법 마이크로인터랙션 피드백 수정',
          'B2C 다중 숍 지갑 카드 스와이프 슬라이더 3D Glassmorphism 레이아웃 완료',
          '임계치 초과 고액 충전 경고창 및 암호 2차 인증 락 화면 최종 완료'
        ],
        auditor: [
          '수동 충전 한글 실시간 번역 한도 초과(100만 원) 가상 해킹 크리티컬 오딧 중',
          '시술 차감 할인 제외 공식 계산기 실질 디자이너 인센티브 정합성 오딧 패스',
          'Chrome Extension DOM 감지 스크립트 인젝션 차단 변수 점검',
          'Vibe 로컬 에이전트 키보드 매크로 Win32 API 호환성 테스트 통과'
        ]
      };

      const tasks = tasksMap[targetAgent.id];
      const nextTask = tasks[Math.floor(Math.random() * tasks.length)];
      
      // Dynamic token usage calculations
      const addInput = Math.floor(Math.random() * 8000) + 2000;
      const addOutput = Math.floor(Math.random() * 2000) + 500;
      const addCost = Number((addInput * 0.000003 + addOutput * 0.000015).toFixed(4));

      // Update Agent State
      setAgents(prev => prev.map((a, i) => {
        if (i === randomIndex) {
          return {
            ...a,
            state: nextState,
            task: nextTask,
            energy: Math.max(10, Math.min(100, a.energy + (nextState === 'IDLE' ? 10 : -5))),
            inputTokens: a.inputTokens + addInput,
            outputTokens: a.outputTokens + addOutput,
            costUsd: Number((a.costUsd + addCost).toFixed(2))
          };
        }
        return a;
      }));

      // Add log
      const timeStr = new Date().toLocaleTimeString('ko-KR', { hour12: false });
      let logType: 'info' | 'success' | 'warning' | 'error' = 'info';
      if (nextState === 'ERROR') logType = 'error';
      else if (nextState === 'DONE') logType = 'success';
      else if (nextState === 'COLLABORATING') logType = 'warning';

      setLogs(prev => [
        ...prev,
        {
          id: Date.now(),
          timestamp: timeStr,
          content: `🤖 [${targetAgent.name}] ${targetAgent.role} ➔ 상태: ${nextState} | 업무: ${nextTask}`,
          type: logType
        }
      ].slice(-50)); // Keep last 50 logs

      // Simulate POS automatic event generation sometimes
      if (Math.random() > 0.8 && pendingQueue.length < 5) {
        const randAmount = (Math.floor(Math.random() * 5) + 1) * 100000;
        const newQueueItem = {
          id: Date.now(),
          customer: ['홍길동', '김영희', '이찬혁', '박정민'][Math.floor(Math.random() * 4)],
          phone: `010-${Math.floor(Math.random() * 9000 + 1000)}-${Math.floor(Math.random() * 9000 + 1000)}`,
          type: Math.random() > 0.5 ? 'charge' as const : 'deduct' as const,
          amount: randAmount,
          detail: Math.random() > 0.5 ? '지갑 자동충전 임계치 트리거 이벤트 수신' : '시술 완료 차감 전송',
        };
        setPendingQueue(prev => [...prev, newQueueItem]);
        setLogs(l => [...l, {
          id: Date.now() + 1,
          timestamp: timeStr,
          content: `🚨 B2B 대기열: 새로운 정산 건 [${newQueueItem.customer}] ${randAmount.toLocaleString()}원 등록됨`,
          type: 'info'
        }]);
      }

    }, simSpeed);

    return () => clearInterval(interval);
  }, [agents, isSimulating, simSpeed, pendingQueue]);

  // Auto-scroll logs
  useEffect(() => {
    consoleBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Real-time conversion of manual charge amount
  const handleChargeAmountChange = (val: string) => {
    setChargeAmountInput(val);
    const amt = parseInt(val);
    if (!isNaN(amt) && amt >= 1000000) {
      setShowLimitWarning(true);
    } else {
      setShowLimitWarning(false);
    }
  };

  // --- Handlers for Queue/Reconciliation ---
  const approveQueueItem = (id: number) => {
    const item = pendingQueue.find(q => q.id === id);
    if (!item) return;

    // Trigger typing simulation in POS
    if (posAutoSync) {
      setPosTyping(`Typing ${item.customer} - ${item.amount.toLocaleString()}원...`);
      setTimeout(() => {
        setPosTransactions(prev => [
          ...prev,
          {
            id: Date.now(),
            customer: item.customer,
            type: item.type === 'charge' ? '회원권 충전' : '시술 차감',
            amount: item.amount,
            method: item.method === 'card' ? '카드' : item.method === 'cash' ? '현금' : 'Vibe 지갑',
            date: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
            isSynced: true
          }
        ]);
        setPosTyping('');
      }, 1200);
    }

    setPendingQueue(prev => prev.filter(q => q.id !== id));
    
    setLogs(prev => [
      ...prev,
      {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
        content: `✅ 어드민: [정산 대기열] 승인 완료 및 POS 매출 등록 (${item.customer} - ${item.amount.toLocaleString()}원)`,
        type: 'success'
      }
    ]);
  };

  // Submit Manual Charge with security pass validation
  const submitManualCharge = () => {
    const amount = parseInt(chargeAmountInput);
    if (isNaN(amount) || amount <= 0) {
      alert("올바른 충전 금액을 입력하세요.");
      return;
    }

    if (amount >= 1000000 && chargePassword !== 'honey') {
      alert("⚠️ 임계치 한도 승인 실패! 올바른 관리자(허니) 승인 암호를 입력하세요. (힌트: honey)");
      return;
    }

    // Add transaction to POS Simulator & Logs
    setPosTransactions(prev => [
      ...prev,
      {
        id: Date.now(),
        customer: '수동충전고객',
        type: '회원권 충전',
        amount: amount,
        method: chargeMethod === 'card' ? '카드' : chargeMethod === 'cash' ? '현금' : '은행이체',
        date: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
        isSynced: true
      }
    ]);

    setLogs(prev => [
      ...prev,
      {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
        content: `➕ B2B 정산: 회원권 수동 충전 성공 (${amount.toLocaleString()}원, 수단: ${chargeMethod})`,
        type: 'success'
      }
    ]);

    // Reset and close
    setChargeAmountInput('');
    setChargePassword('');
    setShowLimitWarning(false);
    setActiveModal(null);
  };

  // Deduction calculation memoized
  const deductionResult = useMemo(() => {
    const total = parseInt(deductTotal) || 0;
    const exclusion = parseInt(deductExclusion) || 0;
    
    // Calculation Formulas:
    const discountable = Math.max(0, total - exclusion);
    const discountedPart = discountable * (1 - discountRate);
    const finalDeduct = discountedPart + exclusion;
    const totalDiscountedAmount = discountable * discountRate;

    // Designer incentive attribution (Exclusion is 100% designer revenue, discounted is split)
    const designerAttribution = Math.round(exclusion + (discountedPart * 0.9));

    return {
      discountable,
      discountedPart,
      finalDeduct,
      totalDiscountedAmount,
      designerAttribution
    };
  }, [deductTotal, deductExclusion, discountRate]);

  // Execute 시술 차감
  const executeDeduction = () => {
    const amount = deductionResult.finalDeduct;
    setPosTransactions(prev => [
      ...prev,
      {
        id: Date.now(),
        customer: '정산시술고객',
        type: '시술 차감',
        amount: amount,
        method: 'Vibe 지갑',
        date: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
        isSynced: true
      }
    ]);

    setLogs(prev => [
      ...prev,
      {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
        content: `✂️ B2B 차감: 정산 처리 완료. 총 결제액 ${parseInt(deductTotal).toLocaleString()}원 ➔ Vibe 지갑 최종 차감 ${amount.toLocaleString()}원 (디자이너: ${selectedDesigner})`,
        type: 'success'
      }
    ]);

    setActiveModal(null);
  };

  return (
    <div className="bg-[#0b0c10] text-[#c5c6c7] p-6 min-h-screen flex flex-col font-sans select-none">
      {/* --- Top Controller Header --- */}
      <header className="flex justify-between items-center pb-6 border-b border-white/[0.08] mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-serif font-black text-lg italic shadow-lg shadow-indigo-500/20">
            V
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              Vibe AI 에이전트 가상 오피스 대시보드 
              <span className="px-2 py-0.5 rounded-full text-[9px] bg-indigo-500/20 text-indigo-400 font-inter uppercase font-semibold">Stitch MD3 Spec</span>
            </h1>
            <p className="text-xs text-slate-500">실시간 에이전트 협업 분석기 및 POS 연동 무결성 테스트 리그</p>
          </div>
        </div>

        {/* Live Simulator Controllers */}
        <div className="flex items-center gap-4 bg-slate-900/60 p-1.5 rounded-xl border border-white/[0.04]">
          <div className="flex items-center gap-1.5 px-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isSimulating ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`}></span>
            <span className="text-[11px] font-bold text-slate-300 font-inter">{isSimulating ? 'SIMULATOR ACTIVE' : 'SIMULATOR PAUSED'}</span>
          </div>
          
          <div className="h-4 w-px bg-white/[0.08]"></div>

          <div className="flex gap-1.5">
            <button 
              onClick={() => setIsSimulating(!isSimulating)}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                isSimulating ? 'bg-amber-600/20 text-amber-400 border border-amber-500/30' : 'bg-indigo-600 text-white'
              }`}
            >
              {isSimulating ? <Pause size={12} /> : <Play size={12} />}
              {isSimulating ? '일시정지' : '자동 시뮬 시작'}
            </button>
            <button 
              onClick={() => setAgents(INITIAL_AGENTS)}
              className="p-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 rounded-lg border border-white/[0.02]"
              title="리셋 토큰"
            >
              <RefreshCw size={12} />
            </button>
          </div>
        </div>
      </header>

      {/* --- Main 3-Column Layout --- */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* ================= COLUMN 1: VIRTUAL OFFICE FLOOR MAP & LOGS (6/12) ================= */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Virtual Office Floor Plan Layout */}
          <div className="bg-slate-950/80 rounded-2xl border border-white/[0.05] p-5 shadow-2xl relative overflow-hidden flex-1 flex flex-col min-h-[420px]">
            {/* Design Grid Background decoration */}
            <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
            
            <div className="flex justify-between items-center mb-4 z-10">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers size={14} className="text-indigo-400" />
                Vibe Lab 가상 개발 본부 도면 (Floor Map)
              </h2>
              <span className="text-[10px] text-slate-600 font-mono">scale: 1:1 local</span>
            </div>

            {/* Room Grids */}
            <div className="grid grid-cols-6 grid-rows-6 gap-3 flex-1 relative z-10">
              
              {/* Room 1: 기획실 (Market Research Room) - top left */}
              <div className="col-span-3 row-span-3 bg-slate-900/40 rounded-xl border border-white/[0.04] p-3 flex flex-col relative group hover:border-emerald-500/30 transition-colors">
                <span className="text-[9px] font-bold text-slate-500 mb-2 uppercase">Room A: 기획 및 시장조사 부서</span>
                <div className="flex-1 flex items-center justify-center relative">
                  {/* Render Agent if located here */}
                  {agents.filter(a => a.id === 'researcher').map(agent => (
                    <div 
                      key={agent.id}
                      onClick={() => setSelectedAgentId(agent.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 border ${
                        selectedAgentId === agent.id 
                          ? 'bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/10' 
                          : 'bg-slate-800/80 border-white/[0.08] hover:border-slate-700'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full ${agent.avatarColor} flex items-center justify-center text-white font-bold text-xs relative`}>
                        {agent.name.substring(0, 1)}
                        {/* State LED badge */}
                        <span className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-950 ${
                          agent.state === 'IDLE' ? 'bg-emerald-400' :
                          agent.state === 'WORKING' ? 'bg-indigo-400 animate-pulse' :
                          agent.state === 'COLLABORATING' ? 'bg-purple-400' :
                          agent.state === 'ERROR' ? 'bg-rose-500 animate-ping' :
                          'bg-amber-400'
                        }`} />
                      </div>
                      <span className="text-[10px] font-bold text-white mt-1.5">{agent.name}</span>
                      <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-950/60 mt-1 text-slate-400 font-mono">{agent.state}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Room 2: 법률 & 아키텍트 분석실 (Research/Legal desk) - top right */}
              <div className="col-span-3 row-span-3 bg-slate-900/40 rounded-xl border border-white/[0.04] p-3 flex flex-col relative group hover:border-blue-500/30 transition-colors">
                <span className="text-[9px] font-bold text-slate-500 mb-2 uppercase">Room B: 아키텍트 & 보안실</span>
                <div className="flex-1 flex items-center justify-center">
                  {/* Render Agent */}
                  {agents.filter(a => a.id === 'architect').map(agent => (
                    <div 
                      key={agent.id}
                      onClick={() => setSelectedAgentId(agent.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 border ${
                        selectedAgentId === agent.id 
                          ? 'bg-blue-500/10 border-blue-500 shadow-lg shadow-blue-500/10' 
                          : 'bg-slate-800/80 border-white/[0.08] hover:border-slate-700'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full ${agent.avatarColor} flex items-center justify-center text-white font-bold text-xs relative`}>
                        {agent.name.substring(0, 1)}
                        <span className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-950 ${
                          agent.state === 'IDLE' ? 'bg-emerald-400' :
                          agent.state === 'WORKING' ? 'bg-indigo-400 animate-pulse' :
                          agent.state === 'COLLABORATING' ? 'bg-purple-400' :
                          agent.state === 'ERROR' ? 'bg-rose-500 animate-ping' :
                          'bg-amber-400'
                        }`} />
                      </div>
                      <span className="text-[10px] font-bold text-white mt-1.5">{agent.name}</span>
                      <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-950/60 mt-1 text-slate-400 font-mono">{agent.state}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Room 3: UX/UI 디자인 스튜디오 - bottom left */}
              <div className="col-span-2 row-span-3 bg-slate-900/40 rounded-xl border border-white/[0.04] p-3 flex flex-col relative group hover:border-amber-500/30 transition-colors">
                <span className="text-[9px] font-bold text-slate-500 mb-2 uppercase">Room C: 디자인룸</span>
                <div className="flex-1 flex items-center justify-center">
                  {/* Render Agent */}
                  {agents.filter(a => a.id === 'designer').map(agent => (
                    <div 
                      key={agent.id}
                      onClick={() => setSelectedAgentId(agent.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 border ${
                        selectedAgentId === agent.id 
                          ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/10' 
                          : 'bg-slate-800/80 border-white/[0.08] hover:border-slate-700'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full ${agent.avatarColor} flex items-center justify-center text-white font-bold text-xs relative`}>
                        {agent.name.substring(0, 1)}
                        <span className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-950 ${
                          agent.state === 'IDLE' ? 'bg-emerald-400' :
                          agent.state === 'WORKING' ? 'bg-indigo-400 animate-pulse' :
                          agent.state === 'COLLABORATING' ? 'bg-purple-400' :
                          agent.state === 'ERROR' ? 'bg-rose-500 animate-ping' :
                          'bg-amber-400'
                        }`} />
                      </div>
                      <span className="text-[10px] font-bold text-white mt-1.5">{agent.name}</span>
                      <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-950/60 mt-1 text-slate-400 font-mono">{agent.state}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Room 4: PM 및 검수실 (Auditing/PM room) - bottom center */}
              <div className="col-span-2 row-span-3 bg-slate-900/40 rounded-xl border border-white/[0.04] p-3 flex flex-col relative group hover:border-indigo-500/30 transition-colors">
                <span className="text-[9px] font-bold text-slate-500 mb-2 uppercase">Room D: 검수 & PM룸</span>
                <div className="flex-1 flex items-center justify-center">
                  {/* Render Agent */}
                  {agents.filter(a => a.id === 'auditor').map(agent => (
                    <div 
                      key={agent.id}
                      onClick={() => setSelectedAgentId(agent.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 border ${
                        selectedAgentId === agent.id 
                          ? 'bg-indigo-500/10 border-indigo-500 shadow-lg shadow-indigo-500/10' 
                          : 'bg-slate-800/80 border-white/[0.08] hover:border-slate-700'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full ${agent.avatarColor} flex items-center justify-center text-white font-bold text-xs relative`}>
                        {agent.name.substring(0, 1)}
                        <span className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-950 ${
                          agent.state === 'IDLE' ? 'bg-emerald-400' :
                          agent.state === 'WORKING' ? 'bg-indigo-400 animate-pulse' :
                          agent.state === 'COLLABORATING' ? 'bg-purple-400' :
                          agent.state === 'ERROR' ? 'bg-rose-500 animate-ping' :
                          'bg-amber-400'
                        }`} />
                      </div>
                      <span className="text-[10px] font-bold text-white mt-1.5">{agent.name}</span>
                      <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-950/60 mt-1 text-slate-400 font-mono">{agent.state}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Room 5: 협업 라운지 (Shared space) - bottom right */}
              <div className="col-span-2 row-span-3 bg-slate-900/40 rounded-xl border border-dashed border-white/[0.08] p-3 flex flex-col relative">
                <span className="text-[9px] font-bold text-indigo-400 mb-2 uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                  협업 라운지
                </span>
                <div className="flex-1 flex flex-col items-center justify-center text-[10px] text-slate-500 font-mono text-center px-1">
                  <Clock size={14} className="mb-1 text-indigo-500" />
                  <span>에이전트 협업 발생 시 임시 이동 구역</span>
                </div>
              </div>

            </div>
          </div>

          {/* Terminal Console Logs */}
          <div className="bg-black/90 rounded-2xl border border-white/[0.08] p-4 font-mono shadow-2xl h-[180px] flex flex-col">
            <div className="flex justify-between items-center pb-2 border-b border-white/[0.06] mb-2 text-xs text-slate-400">
              <span className="flex items-center gap-2">
                <Terminal size={12} className="text-emerald-500" />
                VIBE_LAB_STREAM_LOG.sh
              </span>
              <span className="text-[10px] text-slate-600">Buffer: 50 lines max</span>
            </div>
            
            <div className="flex-1 overflow-y-auto text-[10.5px] leading-relaxed space-y-1.5 pr-2 select-text no-scrollbar">
              {logs.map(log => (
                <div key={log.id} className="flex items-start gap-2">
                  <span className="text-slate-600 shrink-0">{log.timestamp}</span>
                  <span className={`
                    ${log.type === 'error' ? 'text-rose-500 font-semibold' : 
                      log.type === 'warning' ? 'text-amber-400' : 
                      log.type === 'success' ? 'text-emerald-400 font-medium' : 
                      'text-slate-300'}
                  `}>
                    {log.content}
                  </span>
                </div>
              ))}
              <div ref={consoleBottomRef} />
            </div>
          </div>

        </div>

        {/* ================= COLUMN 2: SELECTED AGENT & TEAM METRICS (3/12) ================= */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {/* Selected Agent Detailed Info Card */}
          <div className="bg-slate-900/60 rounded-2xl border border-white/[0.06] p-5 shadow-2xl flex flex-col relative overflow-hidden">
            {/* Holographic backdrop highlight */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold text-indigo-400 tracking-wider uppercase">에이전트 정밀 인스펙터</span>
              <span className="px-2 py-0.5 rounded bg-white/[0.04] text-[9px] text-slate-400">{selectedAgent.exp}</span>
            </div>

            {/* Profile Summary */}
            <div className="flex items-center gap-3 mb-5">
              <div className={`w-12 h-12 rounded-xl ${selectedAgent.avatarColor} text-white flex items-center justify-center font-bold text-lg relative shadow-lg shadow-indigo-900/20`}>
                {selectedAgent.name.substring(0, 1)}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white leading-tight">{selectedAgent.name}</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">{selectedAgent.role}</p>
              </div>
            </div>

            {/* Current State & Mood */}
            <div className="grid grid-cols-2 gap-3 mb-5 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-white/[0.02]">
                <span className="text-[9px] text-slate-500 block mb-0.5">현재 동작 상태</span>
                <span className={`font-bold font-mono tracking-wide ${
                  selectedAgent.state === 'IDLE' ? 'text-emerald-400' :
                  selectedAgent.state === 'WORKING' ? 'text-indigo-400' :
                  selectedAgent.state === 'COLLABORATING' ? 'text-purple-400' :
                  selectedAgent.state === 'ERROR' ? 'text-rose-500' :
                  'text-amber-400'
                }`}>{selectedAgent.state}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-white/[0.02]">
                <span className="text-[9px] text-slate-500 block mb-0.5">내부 감정 상태</span>
                <span className="font-semibold text-slate-300">{selectedAgent.mood}</span>
              </div>
            </div>

            {/* Energy Bar */}
            <div className="mb-5">
              <div className="flex justify-between items-center text-[10px] text-slate-500 mb-1.5">
                <span>에너지 레벨 (Energy)</span>
                <span className="font-mono font-bold text-slate-300">{selectedAgent.energy}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    selectedAgent.energy > 50 ? 'bg-emerald-500' :
                    selectedAgent.energy > 20 ? 'bg-amber-500' : 'bg-rose-500 animate-pulse'
                  }`}
                  style={{ width: `${selectedAgent.energy}%` }}
                />
              </div>
            </div>

            {/* Current Task Description */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-white/[0.03] text-[11px] mb-5 flex-1 flex flex-col justify-between min-h-[90px]">
              <div>
                <span className="text-[9px] text-slate-500 block mb-1 font-semibold uppercase">진행 중인 태스크 세부 내역</span>
                <p className="text-slate-300 leading-relaxed font-sans">{selectedAgent.task}</p>
              </div>
              <span className="text-[9px] text-slate-600 font-mono block mt-2 text-right">📍 {selectedAgent.location}</span>
            </div>

            {/* Interaction Buttons (1:1 / Sessions) */}
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  setLogs(l => [...l, {
                    id: Date.now(),
                    timestamp: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
                    content: `💬 1:1 면담: [허니님] ➔ [${selectedAgent.name}] 에이전트와 긴급 면담이 활성화되었습니다. "POS 연동 안전장치를 최우선으로 검증하겠습니다."`,
                    type: 'info'
                  }]);
                }}
                className="flex-1 py-2 rounded-lg bg-indigo-650 hover:bg-indigo-700 active:scale-95 text-[11px] font-bold text-white transition-all border border-indigo-500/20"
              >
                1:1 면담 신청
              </button>
              <button 
                onClick={() => {
                  setLogs(l => [...l, {
                    id: Date.now(),
                    timestamp: new Date().toLocaleTimeString('ko-KR', { hour12: false }),
                    content: `🎓 교육 세션: [${selectedAgent.name}]에게 신규 세무/전금법 법령 보강 교육 자료가 성공적으로 주입되었습니다.`,
                    type: 'success'
                  }]);
                }}
                className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-[11px] font-bold text-slate-300 transition-all border border-white/[0.02]"
                title="에듀케이션 세션"
              >
                교육 세션
              </button>
            </div>

          </div>

          {/* Team Overall Token / Cost Statistics Dashboard */}
          <div className="bg-slate-900/60 rounded-2xl border border-white/[0.06] p-4 shadow-2xl flex flex-col gap-3">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu size={14} className="text-emerald-500" />
              실시간 AI 리소스 계측기 (Team Stats)
            </h3>

            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-white/[0.02]">
                <span className="text-[9px] text-slate-500 block mb-0.5">누적 입력 토큰</span>
                <span className="font-mono font-bold text-slate-200">{teamMetrics.totalInput.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-white/[0.02]">
                <span className="text-[9px] text-slate-500 block mb-0.5">누적 출력 토큰</span>
                <span className="font-mono font-bold text-slate-200">{teamMetrics.totalOutput.toLocaleString()}</span>
              </div>
            </div>

            {/* Total Cost Counter */}
            <div className="bg-slate-950 p-3 rounded-xl border border-white/[0.02] flex items-center justify-between">
              <div>
                <span className="text-[9px] text-slate-500 block mb-0.5">예상 사용 비용 (Expected Cost)</span>
                <span className="text-xl font-mono font-bold text-emerald-400">${teamMetrics.totalCost.toFixed(3)}</span>
              </div>
              <DollarSign size={24} className="text-slate-700" />
            </div>

            {/* Mini Progress Card */}
            <div className="bg-indigo-950/20 border border-indigo-500/10 p-3 rounded-xl flex justify-between items-center text-[10.5px]">
              <div>
                <span className="text-[9px] text-indigo-400 font-bold block mb-0.5">프로젝트 검수 통과율</span>
                <span className="text-slate-300 font-medium">4대 에이전트 검증 완료</span>
              </div>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
          </div>

        </div>

        {/* ================= COLUMN 3: B2B LEDGER & VIRTUAL POS EMULATOR (3/12) ================= */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {/* B2B Admin Controls Card */}
          <div className="bg-slate-900/60 rounded-2xl border border-white/[0.06] p-4 shadow-2xl flex flex-col gap-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Calculator size={14} className="text-indigo-400" />
              B2B 정산 제어계 (Admin Tools)
            </h3>
            <p className="text-[10px] text-slate-500">실시간 매장 정산 및 충전/차감 수동 조작 브릿지</p>

            <div className="flex flex-col gap-2 mt-1">
              <button 
                onClick={() => {
                  setChargeAmountInput('');
                  setShowLimitWarning(false);
                  setActiveModal('charge');
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs active:scale-95 transition-all shadow-md shadow-emerald-950/20"
              >
                ➕ 수동 회원권 충전
              </button>
              <button 
                onClick={() => setActiveModal('deduct')}
                className="w-full py-2.5 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs active:scale-95 transition-all"
              >
                ✂️ 시술 금액 정산 차감
              </button>
            </div>

            {/* B2B 정산 대기열 (Pending Queue) list */}
            <div className="mt-3">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mb-2 uppercase">
                <span>정산 대기열 (Pending Queue)</span>
                <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono">{pendingQueue.length}</span>
              </div>

              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 no-scrollbar">
                {pendingQueue.length === 0 ? (
                  <div className="text-[10px] text-slate-600 text-center py-4 border border-dashed border-white/[0.04] rounded-xl font-mono">
                    대기 중인 정산 건 없음
                  </div>
                ) : (
                  pendingQueue.map(item => (
                    <div key={item.id} className="bg-slate-950 p-2.5 rounded-xl border border-white/[0.04] flex flex-col gap-1.5 hover:border-slate-800 transition-colors">
                      <div className="flex justify-between items-center">
                        <span className="text-[10.5px] font-bold text-white">{item.customer}</span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold font-mono ${
                          item.type === 'charge' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {item.type === 'charge' ? '충전요청' : '차감요청'}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 truncate">{item.detail}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono font-bold text-slate-300">{item.amount.toLocaleString()}원</span>
                        <button 
                          onClick={() => approveQueueItem(item.id)}
                          className="px-2 py-0.8 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all rounded text-[9px] font-bold text-white flex items-center gap-0.5"
                        >
                          승인 & POS반영
                          <ArrowRight size={10} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Virtual POS Emulator View */}
          <div className="bg-[#12131a] rounded-2xl border border-white/[0.08] p-4 shadow-2xl flex-1 flex flex-col relative overflow-hidden min-h-[300px]">
            {/* POS Header */}
            <div className="flex justify-between items-center pb-2 border-b border-white/[0.06] mb-3">
              <span className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400">
                <Monitor size={12} className="text-amber-500 animate-pulse" />
                헤어짱 Legacy POS 에뮬레이터 (v8.2)
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>

            {/* Sync Status indicators */}
            <div className="flex justify-between items-center bg-slate-950/80 px-2.5 py-1.5 rounded-lg border border-white/[0.02] text-[10px] mb-3 font-mono">
              <span className="text-slate-500">Vibe 연동 모드:</span>
              <button 
                onClick={() => setPosAutoSync(!posAutoSync)}
                className={`px-1.5 py-0.5 rounded text-[8px] font-bold font-sans ${
                  posAutoSync ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {posAutoSync ? 'AUTO SYNC ON' : 'MANUAL CAPTURE'}
              </button>
            </div>

            {/* Typing Simulation Overlay if active */}
            {posTyping && (
              <div className="absolute inset-0 bg-slate-950/90 z-20 flex flex-col items-center justify-center font-mono text-xs gap-2 border border-amber-500/20">
                <span className="text-amber-500 animate-pulse font-bold">Vibe Agent Macro Typing...</span>
                <span className="text-slate-400 text-[10px]">{posTyping}</span>
              </div>
            )}

            {/* POS Screen Console */}
            <div className="flex-1 bg-slate-950 rounded-lg p-2 border border-white/[0.04] text-[10px] font-mono overflow-y-auto no-scrollbar flex flex-col gap-2">
              <div className="text-[9px] text-slate-600 border-b border-white/[0.02] pb-1 uppercase">POS 일일 회원권 매출 대장</div>
              
              <div className="flex-1 space-y-1.5">
                {posTransactions.map(tx => (
                  <div key={tx.id} className="flex flex-col gap-0.5 border-b border-white/[0.02] pb-1">
                    <div className="flex justify-between text-slate-300 font-bold">
                      <span>{tx.customer} ({tx.type})</span>
                      <span>{tx.amount.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-500">
                      <span>{tx.method} / {tx.date}</span>
                      <span className="text-emerald-500">● 정상반영(Vibe연동)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* POS Manual Input simulation */}
            <div className="mt-3 bg-slate-950 p-2 rounded-xl border border-white/[0.03] space-y-2">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="고객 폰번호 조회" 
                  value={posSearchPhone}
                  onChange={(e) => setPosSearchPhone(e.target.value)}
                  className="bg-slate-900 border border-white/[0.05] rounded px-2 py-1 text-[10px] focus:outline-none focus:border-amber-500 text-white flex-1 font-mono"
                />
                <button 
                  onClick={() => {
                    alert(`POS에서 '${posSearchPhone}' 회원 매핑 완료! (Vibe 지갑 연동 가능 상태)`);
                  }}
                  className="bg-amber-600/20 border border-amber-500/30 text-amber-400 hover:bg-amber-600/30 transition-colors px-2.5 py-1 rounded text-[9px] font-bold"
                >
                  POS 검색
                </button>
              </div>
              <p className="text-[8px] text-slate-500 leading-normal">※ 본 에뮬레이터는 매장에 설치되는 윈도우 로컬 대리인(Vibe Agent)의 가상 타자 입력을 테스트하는 장치입니다.</p>
            </div>

          </div>

        </div>

      </div>

      {/* ============================================================== */}
      {/* ================= MODAL: 1) B2B MANUAL CHARGE ================= */}
      {/* ============================================================== */}
      {activeModal === 'charge' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12131a] border border-white/[0.08] rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 animate-fade-in">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Plus size={16} className="text-emerald-400" />
                고객 멤버십 수동 충전 (B2B 수동 결제)
              </h3>
              <button onClick={() => setActiveModal(null)} className="p-1 text-slate-400 hover:text-white rounded-full">
                <X size={16} />
              </button>
            </div>

            {/* Plan presets */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-slate-500 uppercase font-bold block">1. 충전 플랜 프리셋 선택</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'BLACK', label: '65만 원' },
                  { key: 'PURPLE', label: '45만 원' },
                  { key: 'RED', label: '25만 원' }
                ].map(p => (
                  <button
                    key={p.key}
                    onClick={() => {
                      const presets: Record<string, number> = { BLACK: 650000, PURPLE: 450000, RED: 250000 };
                      handleChargeAmountChange(presets[p.key].toString());
                    }}
                    className="py-2 bg-slate-900 border border-white/[0.04] hover:border-emerald-500 hover:text-white text-[10.5px] rounded-xl text-slate-400 font-semibold active:scale-95 transition-all"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Charge Amount Input with conversion */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-slate-500 uppercase font-bold block">2. 충전 금액 입력</label>
              <div className="relative">
                <input 
                  type="number" 
                  value={chargeAmountInput}
                  onChange={(e) => handleChargeAmountChange(e.target.value)}
                  placeholder="충전 금액을 입력하세요"
                  className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono font-bold"
                />
                <span className="absolute right-4 top-2.5 text-slate-500 text-xs font-semibold">원</span>
              </div>
              
              {/* Real-time Korean Word Converter (Anti-Fat-Finger) */}
              {chargeAmountInput && (
                <div className="bg-slate-950 px-3 py-2 rounded-xl border border-white/[0.02] flex justify-between items-center text-xs">
                  <span className="text-[10px] text-slate-500">한글 실시간 변환:</span>
                  <span className="font-bold text-emerald-400 font-sans">{numberToKorean(parseInt(chargeAmountInput))}</span>
                </div>
              )}
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="text-[9px] text-slate-500 uppercase font-bold block">3. 결제 수단 선택</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'card', label: '신용카드' },
                  { key: 'cash', label: '현금 영수증' },
                  { key: 'transfer', label: '계좌 이체' }
                ].map(m => (
                  <button
                    key={m.key}
                    onClick={() => setChargeMethod(m.key as any)}
                    className={`py-2 text-[10.5px] rounded-xl font-bold transition-all ${
                      chargeMethod === m.key 
                        ? 'bg-emerald-600 text-white border border-emerald-500' 
                        : 'bg-slate-900 border border-white/[0.04] text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* High Limit Fat-Finger Warning & Administrative Password Lock */}
            {showLimitWarning && (
              <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-3 space-y-2 text-[11px]">
                <div className="flex gap-2 text-rose-400 font-bold items-center">
                  <AlertTriangle size={14} className="animate-bounce" />
                  <span>⚠️ 한도 초과: 1회 고액 충전 경고 (100만 원 이상)</span>
                </div>
                <p className="text-slate-400 leading-normal">
                  100만 원 이상의 비정상적 고액 오입력을 방지하기 위해 관리자 승인 암호 2차 인증이 의무화됩니다.
                </p>
                <input 
                  type="password"
                  value={chargePassword}
                  onChange={(e) => setChargePassword(e.target.value)}
                  placeholder="승인 암호 입력 ('honey')"
                  className="w-full bg-[#0a0a0c] border border-rose-500/20 rounded-lg px-3 py-1.5 text-[10.5px] text-white focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>
            )}

            {/* Confirm Submit */}
            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => setActiveModal(null)}
                className="flex-1 py-2.5 bg-slate-900 border border-white/[0.04] rounded-xl text-xs text-slate-400 font-bold hover:text-white transition-all active:scale-95"
              >
                취소
              </button>
              <button 
                onClick={submitManualCharge}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl active:scale-95 transition-all shadow-lg shadow-emerald-950/20"
              >
                충전 완료 승인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ================= MODAL: 2) B2B DEDUCTION CALCULATOR ============ */}
      {/* ============================================================== */}
      {activeModal === 'deduct' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12131a] border border-white/[0.08] rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 animate-fade-in">
            
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Calculator size={16} className="text-indigo-400" />
                시술 금액 차감 정산 계산기 (Fail-Safe)
              </h3>
              <button onClick={() => setActiveModal(null)} className="p-1 text-slate-400 hover:text-white rounded-full">
                <X size={16} />
              </button>
            </div>

            {/* Attributed Designer */}
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 uppercase font-bold block">담당 디자이너 지정</label>
              <select
                value={selectedDesigner}
                onChange={(e) => setSelectedDesigner(e.target.value)}
                className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
              >
                {['민우 실장', '수진 부원장', '하은 디자이너'].map(d => (
                  <option key={d} value={d} className="bg-slate-900">{d}</option>
                ))}
              </select>
            </div>

            {/* Total Price input */}
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 uppercase font-bold block">1. 전체 청구 총 금액 (시술 합계)</label>
              <div className="relative">
                <input 
                  type="number"
                  value={deductTotal}
                  onChange={(e) => setDeductTotal(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
                <span className="absolute right-3 top-2 text-slate-500 text-xs">원</span>
              </div>
            </div>

            {/* Exclusion Price (product/clinic) */}
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 uppercase font-bold block flex justify-between">
                <span>2. 할인 제외 대상 금액</span>
                <span className="text-amber-500 font-normal">※ 약품/클리닉/제품 등은 할인 제외</span>
              </label>
              <div className="relative">
                <input 
                  type="number"
                  value={deductExclusion}
                  onChange={(e) => setDeductExclusion(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
                <span className="absolute right-3 top-2 text-slate-500 text-xs">원</span>
              </div>
            </div>

            {/* Membership Tier Discount mapping */}
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 uppercase font-bold block">3. 적용 회원권 등급 할인율</label>
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                {[
                  { rate: 0.20, label: 'BLACK (20%)' },
                  { rate: 0.15, label: 'PURPLE (15%)' },
                  { rate: 0.10, label: 'RED (10%)' }
                ].map(r => (
                  <button
                    key={r.rate}
                    onClick={() => setDiscountRate(r.rate)}
                    className={`py-1.5 rounded-lg font-bold transition-all ${
                      discountRate === r.rate 
                        ? 'bg-indigo-650 text-white border border-indigo-500' 
                        : 'bg-slate-900 border border-white/[0.04] text-slate-400'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Calculation Result Sheet */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-white/[0.03] space-y-2 text-xs">
              <div className="flex justify-between text-slate-500 text-[10px] uppercase font-mono pb-1 border-b border-white/[0.02]">
                <span>정산 분리 명세 (Calculated Invoice)</span>
                <span>VAT포함</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">할인 적용 대상 시술액:</span>
                <span className="font-mono text-slate-200">{deductionResult.discountable.toLocaleString()}원</span>
              </div>
              <div className="flex justify-between text-indigo-400">
                <span>회원권 등급 할인 적용가 ({discountRate * 100}%):</span>
                <span className="font-mono font-bold">-{deductionResult.totalDiscountedAmount.toLocaleString()}원</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">할인 제외 품목 합산액:</span>
                <span className="font-mono text-slate-200">+{parseInt(deductExclusion).toLocaleString()}원</span>
              </div>
              <div className="h-px bg-white/[0.08] my-1" />
              <div className="flex justify-between text-white font-bold">
                <span className="flex items-center gap-1">
                  지갑 최종 차감(결제) 예정액
                </span>
                <span className="font-mono text-emerald-400">{deductionResult.finalDeduct.toLocaleString()}원</span>
              </div>

              {/* Designer incentive attribution info */}
              <div className="bg-indigo-950/20 border border-indigo-500/10 p-2 rounded-lg text-[10.5px] mt-2 text-slate-400 leading-normal">
                <span className="text-indigo-300 font-bold block mb-0.5">디자이너 기여 매출 정산 (Incentive)</span>
                제외 품목 100% 반영 및 시술 정합 할인율 분할 산출 정산액: <strong className="text-white font-mono">{deductionResult.designerAttribution.toLocaleString()}원</strong>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => setActiveModal(null)}
                className="flex-1 py-2.5 bg-slate-900 border border-white/[0.04] rounded-xl text-xs text-slate-400 font-bold hover:text-white transition-all active:scale-95"
              >
                취소
              </button>
              <button 
                onClick={executeDeduction}
                className="flex-1 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl active:scale-95 transition-all shadow-lg"
              >
                차감 승인 완료
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
