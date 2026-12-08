import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon, ArrowRightLeft } from 'lucide-react';

export default function CategoryChart({ breakdown = [], currency = 'USD', activeType, setActiveType }) {
  const [activeIndex, setActiveIndex] = useState(null);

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

  const totalAmount = breakdown.reduce((sum, item) => sum + item.amount, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl text-xs space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: data.color }}></span>
            <span className="font-bold text-white">{data.name}</span>
          </div>
          <p className="text-slate-300">
            Amount: <span className="font-semibold text-white">{sym}{data.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          </p>
          <p className="text-slate-400">
            Share: <span className="font-semibold text-white">{data.percentage}%</span> ({data.transactionCount} txns)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5 shadow-lg backdrop-blur-sm flex flex-col justify-between">
      
      {/* Header & Toggle */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-sky-400" /> Category Breakdown
          </h2>

          <div className="flex items-center bg-slate-900/60 p-0.5 rounded-lg border border-slate-700 text-xs">
            <button
              onClick={() => setActiveType('expense')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                activeType === 'expense'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Expenses
            </button>
            <button
              onClick={() => setActiveType('income')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                activeType === 'income'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Income
            </button>
          </div>
        </div>
        <p className="text-xs text-slate-400 mb-4">Distribution of total {activeType} across categories</p>
      </div>

      {/* Content Grid */}
      {breakdown.length === 0 ? (
        <div className="w-full h-56 flex flex-col items-center justify-center text-slate-500 text-xs">
          <ArrowRightLeft className="w-8 h-8 mb-2 opacity-50" />
          No {activeType} category data available for selected timeframe.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          
          {/* Donut Chart */}
          <div className="w-full h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="amount"
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  {breakdown.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color || '#6366F1'}
                      stroke="#1e293b"
                      strokeWidth={2}
                      className="transition-all duration-300 hover:opacity-85 cursor-pointer"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Donut Center Total Label */}
            <div className="absolute flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total</span>
              <span className="text-sm font-extrabold text-white">
                {sym}{totalAmount > 10000 ? `${(totalAmount/1000).toFixed(1)}k` : totalAmount.toFixed(0)}
              </span>
            </div>
          </div>

          {/* Category List */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {breakdown.map((item, idx) => (
              <div
                key={item.id}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                className={`p-2 rounded-lg transition-all flex items-center justify-between text-xs border ${
                  activeIndex === idx ? 'bg-slate-700/60 border-slate-600' : 'bg-slate-900/40 border-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                  <span className="font-medium text-slate-200 truncate">{item.name}</span>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-bold text-white">
                    {sym}{item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold">
                    {item.percentage}%
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
}
