import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import FilterBar from './components/FilterBar';
import MetricCards from './components/MetricCards';
import TrendsChart from './components/TrendsChart';
import CategoryChart from './components/CategoryChart';
import IncomeVsExpenseChart from './components/IncomeVsExpenseChart';
import BudgetProgress from './components/BudgetProgress';
import TransactionTable from './components/TransactionTable';
import TransactionModal from './components/TransactionModal';
import CategoryModal from './components/CategoryModal';

import {
  fetchHealth,
  fetchUsers,
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  fetchTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  fetchSummaryReport,
  fetchTrendsReport,
  fetchCategoryBreakdownReport,
  fetchBudgetStatusReport,
  seedDatabase,
  getExportCsvUrl
} from './services/api';

export default function App() {
  // DB & User State
  const [dbMode, setDbMode] = useState('Local DB');
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(1);
  const currentUser = users.find(u => u.id === currentUserId) || { id: 1, name: 'Alex Morgan', currency: 'USD' };

  // Data States
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, netSavings: 0, savingsRate: 0, transactionCount: 0 });
  const [trends, setTrends] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [budgetStatus, setBudgetStatus] = useState([]);

  // Filter States
  const [datePreset, setDatePreset] = useState('this_month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [breakdownType, setBreakdownType] = useState('expense');

  // UI Modal States
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg, type = 'info') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Compute date ranges based on preset selection
  const updateDatesFromPreset = (presetKey) => {
    const now = new Date();
    let start = '';
    let end = '';

    const formatDateStr = (d) => d.toISOString().split('T')[0];

    if (presetKey === 'this_month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      start = formatDateStr(firstDay);
      end = formatDateStr(now);
    } else if (presetKey === 'last_30') {
      const past30 = new Date();
      past30.setDate(now.getDate() - 30);
      start = formatDateStr(past30);
      end = formatDateStr(now);
    } else if (presetKey === 'last_3_months') {
      const past3m = new Date();
      past3m.setMonth(now.getMonth() - 3);
      start = formatDateStr(past3m);
      end = formatDateStr(now);
    } else if (presetKey === 'ytd') {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      start = formatDateStr(startOfYear);
      end = formatDateStr(now);
    } else if (presetKey === 'all') {
      start = '';
      end = '';
    }

    setStartDate(start);
    setEndDate(end);
  };

  useEffect(() => {
    if (datePreset !== 'custom') {
      updateDatesFromPreset(datePreset);
    }
  }, [datePreset]);

  // Initial Load: Health check, users, categories
  useEffect(() => {
    const initApp = async () => {
      try {
        const health = await fetchHealth();
        setDbMode(health.dbMode);

        const uList = await fetchUsers();
        setUsers(uList);
        if (uList.length > 0) setCurrentUserId(uList[0].id);

        const cList = await fetchCategories(currentUserId);
        setCategories(cList);
      } catch (err) {
        console.error("Initialization error:", err);
      }
    };
    initApp();
  }, []);

  // Refresh Categories when user switches
  useEffect(() => {
    fetchCategories(currentUserId).then(setCategories).catch(console.error);
  }, [currentUserId]);

  // Main Dashboard Data Loader
  const loadDashboardData = useCallback(async () => {
    try {
      const params = {
        userId: currentUserId,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        categoryId: selectedCategory || undefined,
        type: selectedType || undefined,
        search: searchTerm || undefined
      };

      const [txList, sumRes, trendRes, breakRes, budgetRes] = await Promise.all([
        fetchTransactions(params),
        fetchSummaryReport({ userId: currentUserId, startDate: params.startDate, endDate: params.endDate }),
        fetchTrendsReport({ userId: currentUserId, startDate: params.startDate, endDate: params.endDate }),
        fetchCategoryBreakdownReport({ userId: currentUserId, startDate: params.startDate, endDate: params.endDate, type: breakdownType }),
        fetchBudgetStatusReport({ userId: currentUserId, startDate: params.startDate, endDate: params.endDate })
      ]);

      setTransactions(txList);
      setSummary(sumRes);
      setTrends(trendRes);
      setBreakdown(breakRes);
      setBudgetStatus(budgetRes);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    }
  }, [currentUserId, startDate, endDate, selectedCategory, selectedType, searchTerm, breakdownType]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Handlers for Transaction CRUD
  const handleSaveTransaction = async (data) => {
    try {
      if (editingTx) {
        await updateTransaction(editingTx.id, data);
        showToast('Transaction updated successfully!', 'success');
      } else {
        await createTransaction(data);
        showToast('New transaction added!', 'success');
      }
      setIsTxModalOpen(false);
      setEditingTx(null);
      loadDashboardData();
    } catch (err) {
      showToast(`Failed to save: ${err.message}`, 'error');
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      showToast('Transaction deleted', 'info');
      loadDashboardData();
    } catch (err) {
      showToast(`Delete failed: ${err.message}`, 'error');
    }
  };

  // Handlers for Category CRUD
  const handleAddCategory = async (data) => {
    try {
      await createCategory(data);
      showToast('Category created!', 'success');
      const cList = await fetchCategories(currentUserId);
      setCategories(cList);
      loadDashboardData();
    } catch (err) {
      showToast(`Category add failed: ${err.message}`, 'error');
    }
  };

  const handleUpdateCategory = async (id, data) => {
    try {
      await updateCategory(id, data);
      showToast('Category updated!', 'success');
      const cList = await fetchCategories(currentUserId);
      setCategories(cList);
      loadDashboardData();
    } catch (err) {
      showToast(`Category update failed: ${err.message}`, 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete category? Transactions using it will be uncategorized.')) return;
    try {
      await deleteCategory(id);
      showToast('Category removed', 'info');
      const cList = await fetchCategories(currentUserId);
      setCategories(cList);
      loadDashboardData();
    } catch (err) {
      showToast(`Category delete failed: ${err.message}`, 'error');
    }
  };

  // Database Seed Handler
  const handleSeedDB = async () => {
    setIsSeeding(true);
    try {
      await seedDatabase();
      showToast('Database reset and seeded with realistic sample data!', 'success');
      const cList = await fetchCategories(currentUserId);
      setCategories(cList);
      await loadDashboardData();
    } catch (err) {
      showToast(`Seeding failed: ${err.message}`, 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  // Reset Filters Handler
  const handleResetFilters = () => {
    setDatePreset('this_month');
    setSelectedCategory('');
    setSelectedType('');
    setSearchTerm('');
  };

  // CSV Download trigger
  const handleExportCsv = () => {
    const url = getExportCsvUrl({
      userId: currentUserId,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      categoryId: selectedCategory || undefined,
      type: selectedType || undefined,
      search: searchTerm || undefined
    });
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans pb-12">
      
      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-2xl text-xs font-semibold flex items-center gap-2 animate-bounce ${
          toastMessage.type === 'success' ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40' :
          toastMessage.type === 'error' ? 'bg-rose-950/90 text-rose-300 border-rose-500/40' :
          'bg-slate-900/90 text-slate-200 border-slate-700'
        }`}>
          <span>{toastMessage.msg}</span>
        </div>
      )}

      {/* Top Header Navbar */}
      <Navbar
        users={users}
        currentUser={currentUser}
        onSelectUser={setCurrentUserId}
        onOpenAddTx={() => { setEditingTx(null); setIsTxModalOpen(true); }}
        onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
        onSeedDB={handleSeedDB}
        isSeeding={isSeeding}
        dbMode={dbMode}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6 flex-1 w-full">
        
        {/* Timeframe & Search Filter Bar */}
        <FilterBar
          datePreset={datePreset}
          setDatePreset={setDatePreset}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedType={selectedType}
          setSelectedType={setSelectedType}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          categories={categories}
          onResetFilters={handleResetFilters}
          onExportCsv={handleExportCsv}
        />

        {/* Top Metric Cards */}
        <MetricCards summary={summary} currency={currentUser.currency} />

        {/* Recharts Analytics Row 1: Timeline Area Chart & Donut Category Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TrendsChart trends={trends} currency={currentUser.currency} />
          </div>
          <div className="lg:col-span-1">
            <CategoryChart
              breakdown={breakdown}
              currency={currentUser.currency}
              activeType={breakdownType}
              setActiveType={setBreakdownType}
            />
          </div>
        </div>

        {/* Recharts Analytics Row 2: Category Budget Limits vs Consumption */}
        <BudgetProgress budgetStatus={budgetStatus} currency={currentUser.currency} />

        {/* Interactive Transaction Management Table */}
        <TransactionTable
          transactions={transactions}
          currency={currentUser.currency}
          onEditTransaction={(tx) => { setEditingTx(tx); setIsTxModalOpen(true); }}
          onDeleteTransaction={handleDeleteTransaction}
        />

      </main>

      {/* Transaction Modal Dialog */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSave={handleSaveTransaction}
        categories={categories}
        editingTx={editingTx}
        userId={currentUserId}
      />

      {/* Category Manager Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
        userId={currentUserId}
      />

      {/* Footer */}
      <footer className="mt-12 text-center text-xs text-slate-500 border-t border-slate-900 pt-6">
        Expense Tracker & Reporting Dashboard • React, Node.js, Express, PostgreSQL, Recharts
      </footer>

    </div>
  );
}
