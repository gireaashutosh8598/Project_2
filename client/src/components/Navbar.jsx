import React from 'react';
import { Wallet, PlusCircle, RefreshCw, Database, User, ShieldCheck } from 'lucide-react';

export default function Navbar({ 
  users = [], 
  currentUser, 
  onSelectUser, 
  onOpenAddTx, 
  onOpenCategoryModal,
  onSeedDB, 
  isSeeding, 
  dbMode 
}) {
  return (
    <header className="bg-slate-800/80 backdrop-blur-md border-b border-slate-700/60 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-sky-500 to-emerald-400 p-0.5 shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                <Wallet className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                ExpenseTracker <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Dashboard</span>
              </h1>
              <p className="text-xs text-slate-400 font-medium">React • Express • PostgreSQL • Recharts</p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-3">
            
            {/* DB Mode Indicator Badge */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-700 text-xs text-slate-300" title="Relational Database Adapter Status">
              <Database className={`w-3.5 h-3.5 ${dbMode === 'PostgreSQL' ? 'text-emerald-400' : 'text-sky-400'}`} />
              <span className="font-semibold text-slate-200">{dbMode}</span>
            </div>

            {/* User Selector Dropdown */}
            {users.length > 0 && (
              <div className="relative flex items-center bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-600 transition-all">
                <User className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
                <select
                  className="bg-transparent text-white font-medium focus:outline-none cursor-pointer pr-1"
                  value={currentUser?.id || 1}
                  onChange={(e) => onSelectUser(parseInt(e.target.value))}
                >
                  {users.map(u => (
                    <option key={u.id} value={u.id} className="bg-slate-800 text-white">
                      {u.name} ({u.currency})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Seed / Reset DB Button */}
            <button
              onClick={onSeedDB}
              disabled={isSeeding}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-600/60 transition-all disabled:opacity-50"
              title="Reset and Seed Sample Transactions & Categories"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSeeding ? 'animate-spin text-indigo-400' : ''}`} />
              <span className="hidden sm:inline">{isSeeding ? 'Seeding...' : 'Reset Seed Data'}</span>
            </button>

            {/* Category Manager Button */}
            <button
              onClick={onOpenCategoryModal}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-600/60 transition-all"
            >
              Categories
            </button>

            {/* Add Transaction CTA */}
            <button
              onClick={onOpenAddTx}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Transaction</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
