
import React from 'react';
import { Transaction } from '../types';
import { Scissors, CreditCard, Calendar, TrendingDown } from 'lucide-react';

interface HistoryListProps {
  transactions: Transaction[];
}

export const HistoryList: React.FC<HistoryListProps> = ({ transactions }) => {
  return (
    <div className="space-y-4">
      {transactions.map((t) => {
        const isUsage = t.type === 'usage';
        const hasSavings = isUsage && t.savedAmount && t.savedAmount > 0;

        return (
          <article 
            key={t.id} 
            className="flex flex-col p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/40 shadow-sm transition-all hover:bg-white/80"
          >
            <div className="flex items-start">
              {/* Icon Container */}
              <div className={`
                flex items-center justify-center w-10 h-10 rounded-full mr-3 shrink-0 mt-1
                ${!isUsage ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}
              `}>
                {!isUsage ? <CreditCard size={18} /> : <Scissors size={18} />}
              </div>
              
              <div className="flex-1 min-w-0">
                {/* Header Row */}
                <div className="flex justify-between items-start mb-0.5">
                  <h3 className="text-slate-900 font-bold truncate pr-2 text-sm">
                    {t.description}
                  </h3>
                  <span className={`text-base font-bold whitespace-nowrap ${!isUsage ? 'text-blue-600' : 'text-slate-900'}`}>
                    {!isUsage ? '+' : ''}{Math.abs(t.amount).toLocaleString()}
                  </span>
                </div>

                {/* Savings Visualization Row (The Core UX Improvement) */}
                {hasSavings && (
                  <div className="flex justify-end items-center gap-2 mb-2">
                    <span className="text-xs text-slate-400 line-through decoration-slate-400/50">
                      {t.originalPrice?.toLocaleString()}원
                    </span>
                    <div className="flex items-center gap-1 bg-rose-50 px-1.5 py-0.5 rounded text-[10px] font-bold text-rose-600 border border-rose-100">
                      <TrendingDown size={10} />
                      <span>{t.savedAmount?.toLocaleString()}원 할인</span>
                    </div>
                  </div>
                )}
                
                {/* Footer Row */}
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <div className="flex items-center gap-1 font-inter">
                    <Calendar size={11} />
                    <span>{t.date}</span>
                  </div>
                  <span className="font-medium bg-slate-100/50 px-1.5 py-0.5 rounded text-slate-500">
                    잔액 {t.balanceAfter.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};
