import React from 'react';
import { Calendar, Filter, Search, X, Download } from 'lucide-react';

export default function FilterBar({
  datePreset,
  setDatePreset,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  selectedCategory,
  setSelectedCategory,
  selectedType,
  setSelectedType,
  searchTerm,
  setSearchTerm,
  categories = [],
  onResetFilters,
  onExportCsv
}) {
  const presets = [
    { key: 'this_month', label: 'This Month' },
    { key: 'last_30', label: 'Last 30 Days' },
    { key: 'last_3_months', label: 'Last 3 Months' },
    { key: 'ytd', label: 'Year to Date' },
    { key: 'all', label: 'All Time' },
    { key: 'custom', label: 'Custom Range' },
  ];

  return (
    <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 shadow-sm backdrop-blur-sm space-y-3">
      
      {/* Top Row: Presets & Quick Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Preset Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400 mr-1.5 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Timeframe:
          </span>
          {presets.map(p => (
            <button
              key={p.key}
              onClick={() => setDatePreset(p.key)}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
                datePreset === p.key
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 font-semibold'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Export CSV Button */}
        <button
          onClick={onExportCsv}
          className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-300 bg-slate-900/60 hover:bg-slate-700/60 border border-slate-700 rounded-lg transition-all"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Custom Date Pickers (Shown if Custom preset selected) */}
      {datePreset === 'custom' && (
        <div className="flex items-center gap-3 pt-2 border-t border-slate-700/40">
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">From:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">To:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      )}

      {/* Bottom Row: Search, Category, and Type Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
        
        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search description or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-700 rounded-lg pl-9 pr-8 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')} 
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex items-center bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-transparent text-white focus:outline-none cursor-pointer"
          >
            <option value="" className="bg-slate-800 text-slate-300">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id} className="bg-slate-800 text-white">
                {c.name} ({c.type})
              </option>
            ))}
          </select>
        </div>

        {/* Type Filter */}
        <div className="flex items-center bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full bg-transparent text-white focus:outline-none cursor-pointer"
          >
            <option value="" className="bg-slate-800 text-slate-300">All Types (Income & Expense)</option>
            <option value="expense" className="bg-slate-800 text-rose-400">Expense Only</option>
            <option value="income" className="bg-slate-800 text-emerald-400">Income Only</option>
          </select>
        </div>

        {/* Clear Filters CTA */}
        {(selectedCategory || selectedType || searchTerm || datePreset !== 'this_month') && (
          <button
            onClick={onResetFilters}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-medium transition-all"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}

      </div>

    </div>
  );
}
