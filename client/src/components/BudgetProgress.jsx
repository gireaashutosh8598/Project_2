import React from 'react';
import { Target, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function BudgetProgress({ budgetStatus = [], currency = 'USD' }) {
  const getSymbol = (curr) => {
    switch (curr) {
      case 'EUR': return '€';
      case 'GBP': return '£';
      case 'INR': return '₹';
      case 'CAD': return 'C$';
      default: return '$';
    }
  };
  const sym = getSymbol(currency);

  const categoriesWithBudget = budgetStatus.filter(c => c.budget > 0);

  return (
    <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5 shadow-lg backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" /> Category Budget Tracking
          </h2>
          <p className="text-xs text-slate-400">Monthly spending limits and real-time consumption</p>
        </div>
      </div>

      {categoriesWithBudget.length === 0 ? (
        <div className="text-center py-6 text-xs text-slate-500 bg-slate-900/40 rounded-lg border border-slate-800">
          No budget limits defined yet. Click "Categories" in the top bar to set monthly spending caps!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoriesWithBudget.map((item) => {
            const isExceeded = item.status === 'exceeded';
            const isWarning = item.status === 'warning';
            
            // Progress Bar Color Logic
            let progressColor = 'bg-emerald-500';
            if (isExceeded) progressColor = 'bg-rose-500';
            else if (isWarning) progressColor = 'bg-amber-500';

            return (
              <div
                key={item.id}
                className="bg-slate-900/60 border border-slate-700/80 rounded-lg p-3.5 space-y-2.5 relative"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                    <span className="font-semibold text-xs text-white">{item.name}</span>
                  </div>

                  {/* Status Badge */}
                  {isExceeded && (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      <ShieldAlert className="w-3 h-3" /> Over Budget
                    </span>
                  )}
                  {isWarning && (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <AlertTriangle className="w-3 h-3" /> Near Limit
                    </span>
                  )}
                  {!isExceeded && !isWarning && (
                    <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" /> On Track
                    </span>
                  )}
                </div>

                {/* Spent vs Budget text */}
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-400">
                    Spent: <strong className="text-white">{sym}{item.spent.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                  </span>
                  <span className="text-slate-400">
                    Limit: <strong className="text-slate-300">{sym}{item.budget.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                  </span>
                </div>

                {/* Progress Bar Container */}
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                    style={{ width: `${Math.min(item.percentUsed, 100)}%` }}
                  ></div>
                </div>

                {/* Percentage & Remaining Text */}
                <div className="flex items-center justify-between text-[11px] font-medium pt-0.5">
                  <span className={`${isExceeded ? 'text-rose-400 font-bold' : isWarning ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
                    {item.percentUsed}% Used
                  </span>
                  <span className={item.remaining < 0 ? 'text-rose-400' : 'text-slate-400'}>
                    {item.remaining >= 0 ? `${sym}${item.remaining.toFixed(2)} left` : `${sym}${Math.abs(item.remaining).toFixed(2)} over`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
