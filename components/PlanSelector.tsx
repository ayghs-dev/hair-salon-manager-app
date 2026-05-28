import React from 'react';
import { Check, Info, Sparkles } from 'lucide-react';
import { PLANS } from '../constants';
import { TierType } from '../types';

interface PlanSelectorProps {
  selectedTier: TierType | null;
  onSelect: (tier: TierType) => void;
}

export const PlanSelector: React.FC<PlanSelectorProps> = ({ selectedTier, onSelect }) => {
  const tiers = [TierType.BLACK, TierType.PURPLE, TierType.RED];

  return (
    <div className="space-y-6">
      {/* interactive selector grid */}
      <div className="grid grid-cols-1 gap-4">
        {tiers.map((tier) => {
          const plan = PLANS[tier];
          const isSelected = selectedTier === tier;
          
          return (
            <button
              key={tier}
              onClick={() => onSelect(tier)}
              className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                isSelected 
                  ? 'border-[#0f172a] bg-[#0f172a] text-white shadow-xl translate-y-[-2px] ring-2 ring-amber-500/30' 
                  : 'border-slate-200 bg-white hover:border-slate-300 text-[#0f172a] shadow-sm'
              }`}
              role="radio"
              aria-checked={isSelected}
            >
              {/* Top Row */}
              <div className="w-full flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isSelected ? 'bg-white/10 text-amber-400' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tier} Tier
                  </span>
                  {isSelected && <Sparkles size={12} className="text-amber-400 animate-pulse" />}
                </div>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                  isSelected ? 'border-amber-500 bg-amber-500 text-[#0f172a]' : 'border-slate-300'
                }`}>
                  {isSelected && <Check size={12} strokeWidth={3} />}
                </div>
              </div>

              {/* Price details */}
              <div className="mb-3">
                <h3 className="text-xl font-bold tracking-tight">
                  {plan.price.toLocaleString()}원 충전
                </h3>
                <p className={`text-[10px] mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  보너스 추가 적립 혜택 +{Math.round(plan.price * plan.discount).toLocaleString()}원
                </p>
              </div>

              {/* Grid Benefit Highlights */}
              <div className="w-full pt-3 border-t border-dashed border-slate-200/20 grid grid-cols-2 gap-2 text-[10px]">
                <div className="space-y-0.5">
                  <span className="block text-slate-400 font-semibold">실제 충전 한도액</span>
                  <span className={`font-mono font-bold ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                    {Math.round(plan.price * (1 + plan.discount)).toLocaleString()}원
                  </span>
                </div>
                <div className="space-y-0.5 text-right">
                  <span className="block text-slate-400 font-semibold">적립 혜택 비율</span>
                  <span className="font-bold text-amber-500 font-inter">
                    {Math.round(plan.discount * 100)}% Bonus
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex gap-3 items-start">
        <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <p className="text-[11px] text-slate-500 leading-normal">
          시술 외 일부 약품 및 특수 기기 관리 메뉴는 멤버십 추가 혜택 적용에서 제외될 수 있으며, 선결제금의 유효 기간은 최종 사용일로부터 1년입니다.
        </p>
      </div>
    </div>
  );
};