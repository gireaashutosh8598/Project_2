import React, { useState } from 'react';
import { X, Plus, Edit2, Trash2, Check, Tag } from 'lucide-react';

export default function CategoryModal({
  isOpen,
  onClose,
  categories = [],
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  userId = 1
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState('#6366F1');
  const [budgetLimit, setBudgetLimit] = useState('');

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setName('');
    setType('expense');
    setColor('#6366F1');
    setBudgetLimit('');
    setEditingId(null);
    setIsAdding(true);
  };

  const handleStartEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color || '#6366F1');
    setBudgetLimit(cat.budget_limit || '');
    setIsAdding(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      onUpdateCategory(editingId, {
        name,
        type,
        color,
        budget_limit: parseFloat(budgetLimit || 0)
      });
      setEditingId(null);
    } else {
      onAddCategory({
        user_id: userId,
        name,
        type,
        color,
        budget_limit: parseFloat(budgetLimit || 0)
      });
      setIsAdding(false);
    }
  };

  const presetColors = [
    '#6366F1', '#10B981', '#F59E0B', '#3B82F6', '#EC4899', 
    '#8B5CF6', '#14B8A6', '#EF4444', '#06B6D4', '#84CC16'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-400" /> Category & Budget Limit Manager
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto space-y-4 pr-1">
          
          {/* Add / Edit Form */}
          {(isAdding || editingId) ? (
            <form onSubmit={handleSave} className="bg-slate-900 border border-slate-700/80 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                {editingId ? 'Edit Category' : 'Create New Category'}
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`py-1.5 text-xs font-bold rounded-lg border ${
                    type === 'expense' ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`py-1.5 text-xs font-bold rounded-lg border ${
                    type === 'income' ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  Income
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Travel & Vacations"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {type === 'expense' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Monthly Budget Limit ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00 (Leave 0 for no limit)"
                    value={budgetLimit}
                    onChange={(e) => setBudgetLimit(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {/* Color Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Color Badge</label>
                <div className="flex flex-wrap gap-2">
                  {presetColors.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${
                        color === c ? 'border-white scale-110 shadow' : 'border-transparent opacity-80'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setIsAdding(false); setEditingId(null); }}
                  className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>

            </form>
          ) : (
            <button
              onClick={handleStartAdd}
              className="w-full py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Category</span>
            </button>
          )}

          {/* Categories List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Existing Categories</h4>
            <div className="space-y-1.5">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-2.5 bg-slate-900/60 border border-slate-700/60 rounded-lg text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></span>
                    <div>
                      <span className="font-semibold text-white">{cat.name}</span>
                      <span className="text-[10px] text-slate-400 ml-2 uppercase font-medium">({cat.type})</span>
                      {cat.budget_limit > 0 && (
                        <div className="text-[11px] text-indigo-300 font-medium">
                          Limit: ${parseFloat(cat.budget_limit).toFixed(2)}/mo
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(cat)}
                      className="p-1 text-slate-400 hover:text-indigo-400 rounded"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteCategory(cat.id)}
                      className="p-1 text-slate-400 hover:text-rose-400 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
