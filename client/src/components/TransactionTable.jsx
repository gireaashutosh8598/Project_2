import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Edit2, Trash2, CreditCard, ChevronLeft, ChevronRight, ListFilter } from 'lucide-react';

export default function TransactionTable({
  transactions = [],
  currency = 'USD',
  onEditTransaction,
  onDeleteTransaction
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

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

  const totalPages = Math.ceil(transactions.length / itemsPerPage) || 1;
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl shadow-lg backdrop-blur-sm overflow-hidden flex flex-col justify-between">
      
      {/* Table Header */}
      <div className="px-5 py-4 border-b border-slate-700/60 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ListFilter className="w-5 h-5 text-indigo-400" /> Recent Transactions
          </h2>
          <p className="text-xs text-slate-400">Showing {transactions.length} records</p>
        </div>

        {/* Page counter */}
        {totalPages > 1 && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Page {currentPage} of {totalPages}</span>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="p-1 rounded bg-slate-900 border border-slate-700 hover:bg-slate-700 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4 text-white" />
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="p-1 rounded bg-slate-900 border border-slate-700 hover:bg-slate-700 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table Body */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-900/60 text-slate-400 font-semibold border-b border-slate-700/60">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Payment Method</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/40">
            {paginatedTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  No matching transactions found.
                </td>
              </tr>
            ) : (
              paginatedTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <tr key={tx.id} className="hover:bg-slate-700/30 transition-colors group">
                    
                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-300 font-medium whitespace-nowrap">
                      {tx.date}
                    </td>

                    {/* Description */}
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <div className="flex items-center gap-2">
                        <div className={`p-1 rounded-md ${isIncome ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {isIncome ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                        </div>
                        <span>{tx.description || 'No description'}</span>
                      </div>
                    </td>

                    {/* Category Badge */}
                    <td className="py-3.5 px-4">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white shadow-sm"
                        style={{ backgroundColor: tx.category_color || '#64748B' }}
                      >
                        {tx.category_name || 'Uncategorized'}
                      </span>
                    </td>

                    {/* Payment Method */}
                    <td className="py-3.5 px-4 text-slate-400">
                      <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-slate-900/60 border border-slate-700 text-slate-300">
                        <CreditCard className="w-3 h-3 text-slate-400" />
                        {tx.payment_method || 'Card'}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className={`py-3.5 px-4 text-right font-extrabold text-sm whitespace-nowrap ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isIncome ? '+' : '-'}{sym}{parseFloat(tx.amount).toFixed(2)}
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEditTransaction(tx)}
                          className="p-1.5 rounded-md hover:bg-slate-700 text-slate-400 hover:text-indigo-400 transition-colors"
                          title="Edit Transaction"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="p-1.5 rounded-md hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Delete Transaction"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Pagination Bar */}
      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-400 bg-slate-900/40">
          <span>
            Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, transactions.length)} of {transactions.length} entries
          </span>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
