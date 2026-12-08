import React from 'react';
import { ArrowUpRight, ArrowDownRight, Wallet, PieChart, TrendingUp, DollarSign } from 'lucide-react';

export default function MetricCards({ summary = {}, currency = 'USD' }) {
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
  const { totalIncome = 0, totalExpense = 0, netSavings = 0, savingsRate = 0, transactionCount = 0 } = summary;

  const isPositiveSavings = netSavings >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* 1. Net Savings Balance */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5 shadow-lg relative overflow-hidden backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Net Balance</span>
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className={`text-2xl font-extrabold tracking-tight ${isPositiveSavings ? 'text-white' : 'text-rose-400'}`}>
            {sym}{netSavings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-400">
            <span className={`inline-flex items-center font-medium ${isPositiveSavings ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isPositiveSavings ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
              {isPositiveSavings ? 'Positive Cash Flow' : 'Deficit Cash Flow'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Total Income */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5 shadow-lg relative overflow-hidden backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Income</span>
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-extrabold text-emerald-400 tracking-tight">
            +{sym}{totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-xs text-slate-400 font-medium">
            Total Inflow Recorded
          </div>
        </div>
      </div>

      {/* 3. Total Expenses */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5 shadow-lg relative overflow-hidden backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Expenses</span>
          <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg border border-rose-500/20">
            <ArrowDownRight className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-extrabold text-rose-400 tracking-tight">
            -{sym}{totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-xs text-slate-400 font-medium">
            Total Outflow Recorded
          </div>
        </div>
      </div>

      {/* 4. Savings Rate % */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5 shadow-lg relative overflow-hidden backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Savings Rate</span>
          <div className="p-2 bg-sky-500/10 text-sky-400 rounded-lg border border-sky-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-extrabold text-sky-300 tracking-tight">
            {savingsRate}%
          </div>
          <div className="mt-2 text-xs text-slate-400 font-medium">
            {transactionCount} Total Transactions
          </div>
        </div>
      </div>

    </div>
  );
}
