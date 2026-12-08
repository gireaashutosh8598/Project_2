const express = require('express');
const router = express.Router();
const db = require('../db/db');

// GET summary KPIs (Total Income, Total Expense, Net Savings, Savings Rate %)
router.get('/summary', async (req, res) => {
  try {
    const { userId = 1, startDate, endDate } = req.query;
    const summary = await db.getSummaryReport({ userId, startDate, endDate });
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET trends timeline data for Recharts (Income vs Expense over time)
router.get('/trends', async (req, res) => {
  try {
    const { userId = 1, period = 'month', startDate, endDate } = req.query;
    const trends = await db.getTrendsReport({ userId, period, startDate, endDate });
    res.json(trends);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET category breakdown data for Pie/Donut Chart
router.get('/category-breakdown', async (req, res) => {
  try {
    const { userId = 1, startDate, endDate, type = 'expense' } = req.query;
    const breakdown = await db.getCategoryBreakdownReport({ userId, startDate, endDate, type });
    res.json(breakdown);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET budget status per category (Spent vs Limit)
router.get('/budget-status', async (req, res) => {
  try {
    const { userId = 1, startDate, endDate } = req.query;
    const budgetStatus = await db.getBudgetStatusReport({ userId, startDate, endDate });
    res.json(budgetStatus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET CSV export of transactions
router.get('/export-csv', async (req, res) => {
  try {
    const { userId = 1, startDate, endDate, categoryId, type, search } = req.query;
    const transactions = await db.getTransactions({ userId, startDate, endDate, categoryId, type, search });

    let csvHeader = "ID,Date,Type,Category,Amount,Payment Method,Description\n";
    let csvRows = transactions.map(t => {
      const desc = `"${(t.description || '').replace(/"/g, '""')}"`;
      const cat = `"${(t.category_name || 'Uncategorized').replace(/"/g, '""')}"`;
      return `${t.id},${t.date},${t.type},${cat},${t.amount},${t.payment_method || 'Card'},${desc}`;
    }).join("\n");

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions_report.csv"');
    res.send(csvHeader + csvRows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
