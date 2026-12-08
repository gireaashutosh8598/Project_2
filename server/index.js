require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db/db');

const usersRouter = require('./routes/users');
const categoriesRouter = require('./routes/categories');
const transactionsRouter = require('./routes/transactions');
const reportsRouter = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/users', usersRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/transactions', transactionsRouter);
app.use('/api/reports', reportsRouter);

// Database status & reset/seed endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    dbConnected: true,
    dbMode: db.isPgConnected() ? 'PostgreSQL' : 'SQLite/Local DB'
  });
});

app.post('/api/seed', async (req, res) => {
  try {
    const result = await db.resetAndSeed();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Initialize DB and start server
db.initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`DB Adapter Mode: ${db.isPgConnected() ? 'PostgreSQL' : 'SQLite/Local DB'}`);
  });
});
