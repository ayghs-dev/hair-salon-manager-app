import React from 'react';
import { Check, Info } from 'lucide-react';
import { PLANS } from '../constants';
import { TierType } from '../types';

interface PlanSelectorProps {
  selectedTier: TierType | null;
  onSelect: (tier: TierType) => void;
}

export const PlanSelector: React.FC<PlanSelectorProps> = ({ selectedTier, onSelect }) => {
  const tiers = [TierType.BLACK, TierType.PURPLE, TierType.RED];

  return (
    <div className="grid gap-4">
      {tiers.map((tier) => {
        const plan = PLANS[tier];
        const isSelected = selectedTier === tier;
        
        return (
          <button
            key={tier}
            onClick={() => onSelect(tier)}
            className={`
              relative w-full text-left rounded-2xl p-5 transition-all duration-300 border-2
              ${isSelected 
                ? 'border-blue-600 shadow-xl scale-[1.02] bg-white ring-2 ring-blue-100 ring-offset-2' 
                : 'border-transparent bg-white shadow-md hover:bg-slate-50 hover:shadow-lg'
              }
            `}
            role="radio"
            aria-checked={isSelected}
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold text-white mb-2 ${plan.color}`}>
                  {tier}
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {plan.price.toLocaleString()}원 충전
                </h3>
              </div>
              {isSelected && (
                <div className="flex items-center justify-center w-6 h-6 bg-blue-600 rounded-full">
                  <Check size={14} className="text-white" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-blue-600">{plan.discountRate}%</span>
                <span className="text-sm text-slate-600 font-medium">추가 할인 혜택</span>
              </div>
              
              <ul className="space-y-1 mt-2">
                {plan.benefits.map((benefit) => (
                  <li key={benefit.id} className="flex items-start text-xs text-slate-500">
                    <span className="mr-1.5 mt-0.5 text-blue-500">•</span>
                    {benefit.text}
                  </li>
                ))}
              </ul>
            </div>
            
            {!isSelected && (
               <div className="absolute inset-0 rounded-2xl ring-1 ring-black/5 pointer-events-none" />
            )}
          </button>
        );
      })}

      <div className="mt-4 p-4 bg-slate-100 rounded-xl flex gap-3 items-start">
        <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-500 leading-relaxed">
          헤드스파 및 클리닉 메뉴는 멤버십 할인에서 제외됩니다.<br/>
          멤버십 잔액은 최종 충전일로부터 1년간 유효합니다.
        </p>
      </div>
    </div>
  );
};