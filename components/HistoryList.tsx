import React, { useMemo } from 'react';
import { Scissors, CreditCard, ChevronRight } from 'lucide-react';

interface HistoryListProps {
  transactions: any[];
  onSelectReceipt?: (t: any) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ transactions, onSelectReceipt }) => {
  // Group transactions by date
  const groupedTransactions = useMemo(() => {
    const groups: Record<string, any[]> = {};
    transactions.forEach(t => {
      if (!groups[t.date]) {
        groups[t.date] = [];
      }
      groups[t.date].push(t);
    });
    return groups;
  }, [transactions]);

  return (
    <div className="space-y-6">
      {Object.keys(groupedTransactions).map((date) => (
        <div key={date} className="space-y-2">
          <span className="text-[10.5px] font-bold text-slate-400 block border-l-2 border-amber-600 pl-2 ml-1">
            {date}
          </span>
          <div className="space-y-2">
            {groupedTransactions[date].map((t) => {
              const isUsage = t.type === 'usage';
              const hasSavings = isUsage && t.savedAmount && t.savedAmount > 0;

              return (
                <div 
                  key={t.id} 
                  onClick={() => onSelectReceipt?.(t)}
                  className="bg-white border border-slate-100 hover:border-slate-200 shadow-sm rounded-xl p-3 flex justify-between items-center cursor-pointer transition-all hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      t.type === 'charge' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {t.type === 'charge' ? <CreditCard size={14} /> : <Scissors size={14} />}
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold text-slate-800 block leading-tight">{t.desc || t.description}</span>
                      <span className="text-[9px] text-slate-500 mt-0.5 block">
                        정가 결제금: {t.originalPrice?.toLocaleString() || t.amount.toLocaleString()}원
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <span className={`text-xs font-bold font-inter block ${
                        t.type === 'charge' ? 'text-emerald-600' : 'text-slate-800'
                      }`}>
                        {t.type === 'charge' ? '+' : '-'}{t.amount.toLocaleString()}원
                      </span>
                      {hasSavings && (
                        <span className="text-[8.5px] text-amber-600 font-semibold block">
                          절약 혜택 +{t.savedAmount.toLocaleString()}원
                        </span>
                      )}
                    </div>
                    {onSelectReceipt && <ChevronRight size={12} className="text-slate-400 font-bold" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
