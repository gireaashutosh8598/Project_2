const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const { initialUsers, initialCategories, generateTransactions } = require('./seedData');

// PostgreSQL Pool configuration
const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL || undefined,
  user: process.env.PGUSER || 'postgres',
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'expensetracker',
  password: process.env.PGPASSWORD || 'postgres',
  port: parseInt(process.env.PGPORT || '5432'),
  connectionTimeoutMillis: 2000,
});

let isPgConnected = false;

// Storage file for Fallback DB mode
const DATA_FILE = path.join(__dirname, 'store.json');

// Local Data Store state for Fallback DB
let localStore = {
  users: [],
  categories: [],
  transactions: []
};

function loadLocalStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      localStore = JSON.parse(raw);
    } else {
      seedLocalStore();
    }
  } catch (err) {
    console.error("Error loading local store, re-seeding:", err.message);
    seedLocalStore();
  }
}

function saveLocalStore() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(localStore, null, 2), 'utf8');
  } catch (err) {
    console.error("Error saving local store:", err.message);
  }
}

function seedLocalStore() {
  localStore.users = [...initialUsers];
  localStore.categories = [...initialCategories];
  localStore.transactions = generateTransactions();
  saveLocalStore();
}

// Check database connection mode on startup
async function initDB() {
  try {
    const res = await pgPool.query('SELECT NOW()');
    console.log('Successfully connected to PostgreSQL Database at:', res.rows[0].now);
    isPgConnected = true;

    // Create PostgreSQL tables if not exist
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pgPool.query(schemaSql);
    
    // Check if seeded
    const userCheck = await pgPool.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count) === 0) {
      await seedPostgresDB();
    }
  } catch (err) {
    console.warn(`[DB Mode] PostgreSQL connection not available (${err.message}). Using local JSON DB adapter.`);
    isPgConnected = false;
    loadLocalStore();
  }
}

async function seedPostgresDB() {
  if (!isPgConnected) {
    seedLocalStore();
    return;
  }
  
  await pgPool.query('TRUNCATE transactions, categories, users RESTART IDENTITY CASCADE');

  for (const u of initialUsers) {
    await pgPool.query(
      'INSERT INTO users (id, name, email, currency) VALUES ($1, $2, $3, $4)',
      [u.id, u.name, u.email, u.currency]
    );
  }

  for (const c of initialCategories) {
    await pgPool.query(
      'INSERT INTO categories (id, user_id, name, type, icon, color, budget_limit) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [c.id, c.user_id, c.name, c.type, c.icon, c.color, c.budget_limit]
    );
  }

  const txs = generateTransactions();
  for (const t of txs) {
    await pgPool.query(
      'INSERT INTO transactions (id, user_id, category_id, amount, type, date, description, payment_method) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [t.id, t.user_id, t.category_id, t.amount, t.type, t.date, t.description, t.payment_method]
    );
  }
}

// Exported Database Interface
module.exports = {
  initDB,
  isPgConnected: () => isPgConnected,

  async resetAndSeed() {
    if (isPgConnected) {
      await seedPostgresDB();
    } else {
      seedLocalStore();
    }
    return { success: true, message: 'Database reset and seeded successfully' };
  },

  // Users
  async getUsers() {
    if (isPgConnected) {
      const res = await pgPool.query('SELECT * FROM users ORDER BY id ASC');
      return res.rows;
    }
    return localStore.users;
  },

  async createUser({ name, email, currency }) {
    if (isPgConnected) {
      const res = await pgPool.query(
        'INSERT INTO users (name, email, currency) VALUES ($1, $2, $3) RETURNING *',
        [name, email, currency || 'USD']
      );
      return res.rows[0];
    }
    const newId = localStore.users.length ? Math.max(...localStore.users.map(u => u.id)) + 1 : 1;
    const user = { id: newId, name, email, currency: currency || 'USD', created_at: new Date().toISOString() };
    localStore.users.push(user);
    saveLocalStore();
    return user;
  },

  // Categories
  async getCategories(userId = 1) {
    if (isPgConnected) {
      const res = await pgPool.query(
        'SELECT * FROM categories WHERE user_id = $1 OR user_id IS NULL ORDER BY name ASC',
        [userId]
      );
      return res.rows;
    }
    return localStore.categories.filter(c => c.user_id === parseInt(userId) || c.user_id === null);
  },

  async createCategory({ user_id, name, type, icon, color, budget_limit }) {
    if (isPgConnected) {
      const res = await pgPool.query(
        'INSERT INTO categories (user_id, name, type, icon, color, budget_limit) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [user_id, name, type, icon || 'Tag', color || '#6B7280', budget_limit || 0]
      );
      return res.rows[0];
    }
    const newId = localStore.categories.length ? Math.max(...localStore.categories.map(c => c.id)) + 1 : 1;
    const cat = {
      id: newId,
      user_id: parseInt(user_id),
      name,
      type,
      icon: icon || 'Tag',
      color: color || '#6B7280',
      budget_limit: parseFloat(budget_limit || 0),
      created_at: new Date().toISOString()
    };
    localStore.categories.push(cat);
    saveLocalStore();
    return cat;
  },

  async updateCategory(id, { name, type, icon, color, budget_limit }) {
    if (isPgConnected) {
      const res = await pgPool.query(
        'UPDATE categories SET name = $1, type = $2, icon = $3, color = $4, budget_limit = $5 WHERE id = $6 RETURNING *',
        [name, type, icon, color, budget_limit, id]
      );
      return res.rows[0];
    }
    const index = localStore.categories.findIndex(c => c.id === parseInt(id));
    if (index !== -1) {
      localStore.categories[index] = {
        ...localStore.categories[index],
        name,
        type,
        icon,
        color,
        budget_limit: parseFloat(budget_limit || 0)
      };
      saveLocalStore();
      return localStore.categories[index];
    }
    return null;
  },

  async deleteCategory(id) {
    if (isPgConnected) {
      await pgPool.query('DELETE FROM categories WHERE id = $1', [id]);
      return true;
    }
    localStore.categories = localStore.categories.filter(c => c.id !== parseInt(id));
    saveLocalStore();
    return true;
  },

  // Transactions
  async getTransactions({ userId = 1, startDate, endDate, categoryId, type, search, limit, offset }) {
    if (isPgConnected) {
      let query = `
        SELECT t.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = $1
      `;
      const params = [userId];

      if (startDate) {
        params.push(startDate);
        query += ` AND t.date >= $${params.length}`;
      }
      if (endDate) {
        params.push(endDate);
        query += ` AND t.date <= $${params.length}`;
      }
      if (categoryId) {
        params.push(categoryId);
        query += ` AND t.category_id = $${params.length}`;
      }
      if (type) {
        params.push(type);
        query += ` AND t.type = $${params.length}`;
      }
      if (search) {
        params.push(`%${search}%`);
        query += ` AND (t.description ILIKE $${params.length} OR c.name ILIKE $${params.length})`;
      }

      query += ` ORDER BY t.date DESC, t.id DESC`;

      if (limit) {
        params.push(limit);
        query += ` LIMIT $${params.length}`;
      }
      if (offset) {
        params.push(offset);
        query += ` OFFSET $${params.length}`;
      }

      const res = await pgPool.query(query, params);
      return res.rows;
    }

    // SQLite / Local JSON filter logic
    let list = localStore.transactions
      .filter(t => t.user_id === parseInt(userId))
      .map(t => {
        const cat = localStore.categories.find(c => c.id === t.category_id);
        return {
          ...t,
          category_name: cat ? cat.name : 'Uncategorized',
          category_color: cat ? cat.color : '#9CA3AF',
          category_icon: cat ? cat.icon : 'Tag'
        };
      });

    if (startDate) list = list.filter(t => t.date >= startDate);
    if (endDate) list = list.filter(t => t.date <= endDate);
    if (categoryId) list = list.filter(t => t.category_id === parseInt(categoryId));
    if (type) list = list.filter(t => t.type === type);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.category_name && t.category_name.toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id);

    if (limit || offset) {
      const off = parseInt(offset || 0);
      const lim = parseInt(limit || list.length);
      return list.slice(off, off + lim);
    }

    return list;
  },

  async createTransaction({ user_id, category_id, amount, type, date, description, payment_method }) {
    if (isPgConnected) {
      const res = await pgPool.query(
        'INSERT INTO transactions (user_id, category_id, amount, type, date, description, payment_method) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [user_id, category_id, amount, type, date, description, payment_method || 'Card']
      );
      return res.rows[0];
    }
    const newId = localStore.transactions.length ? Math.max(...localStore.transactions.map(t => t.id)) + 1 : 1;
    const tx = {
      id: newId,
      user_id: parseInt(user_id),
      category_id: category_id ? parseInt(category_id) : null,
      amount: parseFloat(amount),
      type,
      date,
      description,
      payment_method: payment_method || 'Card',
      created_at: new Date().toISOString()
    };
    localStore.transactions.push(tx);
    saveLocalStore();
    return tx;
  },

  async updateTransaction(id, { category_id, amount, type, date, description, payment_method }) {
    if (isPgConnected) {
      const res = await pgPool.query(
        'UPDATE transactions SET category_id = $1, amount = $2, type = $3, date = $4, description = $5, payment_method = $6 WHERE id = $7 RETURNING *',
        [category_id, amount, type, date, description, payment_method, id]
      );
      return res.rows[0];
    }
    const index = localStore.transactions.findIndex(t => t.id === parseInt(id));
    if (index !== -1) {
      localStore.transactions[index] = {
        ...localStore.transactions[index],
        category_id: category_id ? parseInt(category_id) : null,
        amount: parseFloat(amount),
        type,
        date,
        description,
        payment_method
      };
      saveLocalStore();
      return localStore.transactions[index];
    }
    return null;
  },

  async deleteTransaction(id) {
    if (isPgConnected) {
      await pgPool.query('DELETE FROM transactions WHERE id = $1', [id]);
      return true;
    }
    localStore.transactions = localStore.transactions.filter(t => t.id !== parseInt(id));
    saveLocalStore();
    return true;
  },

  // -------------------------------------------------------------
  // AGGREGATION QUERY REPORTS (Powering Dashboard & Recharts)
  // -------------------------------------------------------------

  // Report 1: Summary Statistics (Total Income, Total Expense, Net Balance, Savings Rate %)
  async getSummaryReport({ userId = 1, startDate, endDate }) {
    if (isPgConnected) {
      let query = `
        SELECT 
          type,
          COALESCE(SUM(amount), 0) AS total,
          COUNT(id) as count
        FROM transactions
        WHERE user_id = $1
      `;
      const params = [userId];

      if (startDate) {
        params.push(startDate);
        query += ` AND date >= $${params.length}`;
      }
      if (endDate) {
        params.push(endDate);
        query += ` AND date <= $${params.length}`;
      }

      query += ` GROUP BY type`;

      const res = await pgPool.query(query, params);
      
      let totalIncome = 0;
      let totalExpense = 0;
      let incomeCount = 0;
      let expenseCount = 0;

      res.rows.forEach(r => {
        if (r.type === 'income') {
          totalIncome = parseFloat(r.total);
          incomeCount = parseInt(r.count);
        } else if (r.type === 'expense') {
          totalExpense = parseFloat(r.total);
          expenseCount = parseInt(r.count);
        }
      });

      const netSavings = totalIncome - totalExpense;
      const savingsRate = totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : 0;

      return {
        totalIncome,
        totalExpense,
        netSavings,
        savingsRate: parseFloat(savingsRate),
        transactionCount: incomeCount + expenseCount
      };
    }

    // Local DB Aggregation
    let filtered = localStore.transactions.filter(t => t.user_id === parseInt(userId));
    if (startDate) filtered = filtered.filter(t => t.date >= startDate);
    if (endDate) filtered = filtered.filter(t => t.date <= endDate);

    const totalIncome = filtered
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const totalExpense = filtered
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const netSavings = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : 0;

    return {
      totalIncome,
      totalExpense,
      netSavings,
      savingsRate: parseFloat(savingsRate),
      transactionCount: filtered.length
    };
  },

  // Report 2: Spending Trends (Grouped by Month / Period for Line/Area Chart)
  async getTrendsReport({ userId = 1, period = 'month', startDate, endDate }) {
    if (isPgConnected) {
      let query = `
        SELECT 
          TO_CHAR(date, 'YYYY-MM') AS period_key,
          TO_CHAR(date, 'Mon YYYY') AS period_label,
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
        FROM transactions
        WHERE user_id = $1
      `;
      const params = [userId];

      if (startDate) {
        params.push(startDate);
        query += ` AND date >= $${params.length}`;
      }
      if (endDate) {
        params.push(endDate);
        query += ` AND date <= $${params.length}`;
      }

      query += ` GROUP BY period_key, period_label ORDER BY period_key ASC`;

      const res = await pgPool.query(query, params);
      return res.rows.map(r => ({
        period: r.period_label,
        income: parseFloat(r.income),
        expense: parseFloat(r.expense),
        savings: parseFloat(r.income) - parseFloat(r.expense)
      }));
    }

    // Local DB Monthly aggregation logic
    let filtered = localStore.transactions.filter(t => t.user_id === parseInt(userId));
    if (startDate) filtered = filtered.filter(t => t.date >= startDate);
    if (endDate) filtered = filtered.filter(t => t.date <= endDate);

    const monthlyMap = {};
    filtered.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      
      if (!monthlyMap[key]) {
        monthlyMap[key] = { period: label, income: 0, expense: 0, key };
      }
      if (t.type === 'income') monthlyMap[key].income += parseFloat(t.amount);
      if (t.type === 'expense') monthlyMap[key].expense += parseFloat(t.amount);
    });

    const sortedKeys = Object.keys(monthlyMap).sort();
    return sortedKeys.map(k => ({
      ...monthlyMap[k],
      savings: monthlyMap[k].income - monthlyMap[k].expense
    }));
  },

  // Report 3: Category Breakdown (Pie / Donut Chart Data with Percentages)
  async getCategoryBreakdownReport({ userId = 1, startDate, endDate, type = 'expense' }) {
    if (isPgConnected) {
      let query = `
        SELECT 
          c.id AS category_id,
          c.name,
          c.color,
          c.icon,
          c.budget_limit,
          COALESCE(SUM(t.amount), 0) AS total_amount,
          COUNT(t.id) AS transaction_count
        FROM categories c
        JOIN transactions t ON c.id = t.category_id
        WHERE t.user_id = $1 AND t.type = $2
      `;
      const params = [userId, type];

      if (startDate) {
        params.push(startDate);
        query += ` AND t.date >= $${params.length}`;
      }
      if (endDate) {
        params.push(endDate);
        query += ` AND t.date <= $${params.length}`;
      }

      query += ` GROUP BY c.id, c.name, c.color, c.icon, c.budget_limit ORDER BY total_amount DESC`;

      const res = await pgPool.query(query, params);
      const grandTotal = res.rows.reduce((sum, r) => sum + parseFloat(r.total_amount), 0);

      return res.rows.map(r => ({
        id: r.category_id,
        name: r.name,
        color: r.color,
        icon: r.icon,
        amount: parseFloat(r.total_amount),
        percentage: grandTotal > 0 ? parseFloat(((parseFloat(r.total_amount) / grandTotal) * 100).toFixed(1)) : 0,
        transactionCount: parseInt(r.transaction_count)
      }));
    }

    // Local DB Category Breakdown
    let filtered = localStore.transactions.filter(t => t.user_id === parseInt(userId) && t.type === type);
    if (startDate) filtered = filtered.filter(t => t.date >= startDate);
    if (endDate) filtered = filtered.filter(t => t.date <= endDate);

    const categoryMap = {};
    filtered.forEach(t => {
      const catId = t.category_id;
      const cat = localStore.categories.find(c => c.id === catId);
      const catName = cat ? cat.name : 'Uncategorized';
      const catColor = cat ? cat.color : '#9CA3AF';
      const catIcon = cat ? cat.icon : 'Tag';

      if (!categoryMap[catId]) {
        categoryMap[catId] = {
          id: catId,
          name: catName,
          color: catColor,
          icon: catIcon,
          amount: 0,
          transactionCount: 0
        };
      }
      categoryMap[catId].amount += parseFloat(t.amount);
      categoryMap[catId].transactionCount += 1;
    });

    const categoriesList = Object.values(categoryMap);
    const grandTotal = categoriesList.reduce((sum, c) => sum + c.amount, 0);

    return categoriesList
      .map(c => ({
        ...c,
        percentage: grandTotal > 0 ? parseFloat(((c.amount / grandTotal) * 100).toFixed(1)) : 0
      }))
      .sort((a, b) => b.amount - a.amount);
  },

  // Report 4: Budget vs Actual Progress Report per Category
  async getBudgetStatusReport({ userId = 1, startDate, endDate }) {
    const categories = await this.getCategories(userId);
    const expenseCategories = categories.filter(c => c.type === 'expense');

    let transactions = [];
    if (isPgConnected) {
      let query = `SELECT category_id, SUM(amount) as total FROM transactions WHERE user_id = $1 AND type = 'expense'`;
      const params = [userId];
      if (startDate) {
        params.push(startDate);
        query += ` AND date >= $${params.length}`;
      }
      if (endDate) {
        params.push(endDate);
        query += ` AND date <= $${params.length}`;
      }
      query += ` GROUP BY category_id`;
      const res = await pgPool.query(query, params);
      transactions = res.rows;
    } else {
      let filtered = localStore.transactions.filter(t => t.user_id === parseInt(userId) && t.type === 'expense');
      if (startDate) filtered = filtered.filter(t => t.date >= startDate);
      if (endDate) filtered = filtered.filter(t => t.date <= endDate);

      const catSum = {};
      filtered.forEach(t => {
        catSum[t.category_id] = (catSum[t.category_id] || 0) + parseFloat(t.amount);
      });
      transactions = Object.keys(catSum).map(id => ({ category_id: parseInt(id), total: catSum[id] }));
    }

    const resultMap = {};
    transactions.forEach(r => {
      resultMap[r.category_id] = parseFloat(r.total);
    });

    return expenseCategories.map(c => {
      const spent = resultMap[c.id] || 0;
      const budget = parseFloat(c.budget_limit || 0);
      const remaining = budget - spent;
      const percentUsed = budget > 0 ? parseFloat(((spent / budget) * 100).toFixed(1)) : 0;
      
      let status = 'normal'; // normal (<80%), warning (80-99%), exceeded (>=100%)
      if (budget > 0) {
        if (percentUsed >= 100) status = 'exceeded';
        else if (percentUsed >= 80) status = 'warning';
      }

      return {
        id: c.id,
        name: c.name,
        color: c.color,
        icon: c.icon,
        budget,
        spent,
        remaining,
        percentUsed,
        status
      };
    });
  }
};
