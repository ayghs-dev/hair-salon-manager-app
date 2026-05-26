import React, { useState } from 'react';
import { HelpCircle, FileText, AlertCircle, ChevronDown, ShieldAlert } from 'lucide-react';

interface Policy {
  id: string;
  icon: React.ElementType;
  title: string;
  content: React.ReactNode;
}

// Real-world Policy Data based on Korean Standard Terms
const POLICIES: Policy[] = [
  {
    id: 'usage',
    icon: FileText,
    title: '시술 및 차감 규정',
    content: (
      <ul className="list-disc pl-4 space-y-2 text-slate-300/90 leading-relaxed">
        <li>
          멤버십 할인(10~30%)은 <span className="text-white font-medium">헤어 시술 항목</span>에만 적용됩니다.
        </li>
        <li>
          제품 구매 및 부분 시술(예: 앞머리 컷, 다운펌 단독)은 정상가로 차감됩니다.
        </li>
        <li>
          담당 디자이너 지정이 가능하나, 직급(실장/원장)에 따른 추가 요금이 발생할 수 있습니다.
        </li>
      </ul>
    )
  },
  {
    id: 'refund',
    icon: ShieldAlert,
    title: '환불 및 위약금 규정 (공정위 표준)',
    content: (
      <div className="space-y-3 text-slate-300/90">
        <p>
          환불 요청 시 '소비자분쟁해결기준'에 의거하여 아래 공식에 따라 반환 금액이 산정됩니다.
        </p>
        <div className="bg-white/10 p-3 rounded-lg border border-white/10 text-xs font-mono text-slate-200">
          환불액 = <br/>
          결제 총액 - (정상가 기준 이용금액) - (총 결제액의 10% 위약금)
        </div>
        <p className="text-xs text-amber-500/80 mt-1 flex items-center gap-1">
          <AlertCircle size={10} />
          충전 시 제공된 추가 적립금(보너스)은 환불 시 전액 소멸됩니다.
        </p>
      </div>
    )
  },
  {
    id: 'validity',
    icon: AlertCircle,
    title: '유효기간 및 양도',
    content: (
      <ul className="list-disc pl-4 space-y-2 text-slate-300/90 leading-relaxed">
        <li>
          유효기간은 <span className="text-white font-medium">최종 충전일로부터 1년</span>입니다.
        </li>
        <li>
          직계 가족에 한해 양도가 가능합니다. (가족관계증명서 지참 필수, 타인 양도 불가)
        </li>
      </ul>
    )
  }
];

const AccordionItem: React.FC<{ item: Policy }> = ({ item }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-white/5 last:border-none">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 text-left group focus-visible:outline-none"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          <div className={`
            p-2 rounded-full transition-all duration-300
            ${isOpen ? 'bg-amber-400 text-slate-900' : 'bg-white/5 text-slate-400 group-hover:bg-white/10'}
          `}>
            <item.icon size={16} />
          </div>
          <span className={`text-sm font-medium transition-colors ${isOpen ? 'text-white' : 'text-slate-300'}`}>
            {item.title}
          </span>
        </div>
        <ChevronDown 
          size={16} 
          className={`text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180 text-white' : ''}`} 
        />
      </button>
      <div 
        className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 pb-4' : 'max-h-0 opacity-0'}`}
      >
        <div className="text-xs pl-[3.25rem] pr-2">
          {item.content}
        </div>
      </div>
    </div>
  );
};

export const SupportSection: React.FC = () => {
  return (
    <div className="mt-8 pt-8 border-t border-slate-100/50">
       <div className="flex items-center gap-2 mb-4 px-1">
          <h3 className="text-sm font-bold text-slate-900">이용 안내 및 고객센터</h3>
          <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">Standard Policy</span>
       </div>

       {/* Dark Glassmorphism Container matching 'Black Premium' Theme */}
       <div className="bg-slate-900 rounded-2xl p-5 shadow-2xl shadow-slate-900/20 ring-1 ring-black/5 relative overflow-hidden">
          {/* Subtle Background Noise/Texture */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2 text-amber-400/80 text-xs font-semibold tracking-wider uppercase">
              <HelpCircle size={12} />
              Need Help?
            </div>
            
            <div className="divide-y divide-white/5">
              {POLICIES.map((policy) => (
                <AccordionItem key={policy.id} item={policy} />
              ))}
            </div>
          </div>
       </div>
    </div>
  );
};