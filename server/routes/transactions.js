const express = require('express');
const router = express.Router();
const db = require('../db/db');

// GET transactions with optional filters & pagination
router.get('/', async (req, res) => {
  try {
    const { userId = 1, startDate, endDate, categoryId, type, search, limit, offset } = req.query;
    const transactions = await db.getTransactions({
      userId,
      startDate,
      endDate,
      categoryId,
      type,
      search,
      limit,
      offset
    });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create transaction
router.post('/', async (req, res) => {
  try {
    const { user_id = 1, category_id, amount, type, date, description, payment_method } = req.body;
    if (!amount || !type || !date) {
      return res.status(400).json({ error: 'Amount, type, and date are required' });
    }
    const transaction = await db.createTransaction({
      user_id,
      category_id,
      amount,
      type,
      date,
      description,
      payment_method
    });
    res.status(201).json(transaction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update transaction
router.put('/:id', async (req, res) => {
  try {
    const { category_id, amount, type, date, description, payment_method } = req.body;
    const updated = await db.updateTransaction(req.params.id, {
      category_id,
      amount,
      type,
      date,
      description,
      payment_method
    });
    if (!updated) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE transaction
router.delete('/:id', async (req, res) => {
  try {
    await db.deleteTransaction(req.params.id);
    res.json({ success: true, message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
