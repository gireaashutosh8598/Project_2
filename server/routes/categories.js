const express = require('express');
const router = express.Router();
const db = require('../db/db');

// GET all categories for a user
router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId || 1;
    const categories = await db.getCategories(userId);
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create category
router.post('/', async (req, res) => {
  try {
    const { user_id = 1, name, type, icon, color, budget_limit } = req.body;
    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }
    const category = await db.createCategory({ user_id, name, type, icon, color, budget_limit });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update category
router.put('/:id', async (req, res) => {
  try {
    const { name, type, icon, color, budget_limit } = req.body;
    const updated = await db.updateCategory(req.params.id, { name, type, icon, color, budget_limit });
    if (!updated) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE category
router.delete('/:id', async (req, res) => {
  try {
    await db.deleteCategory(req.params.id);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
