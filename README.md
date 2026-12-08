# Expense Tracker & Reporting Dashboard

A full-stack financial expense tracking and reporting system built with **React**, **Node.js**, **Express**, **PostgreSQL**, and **Recharts**.

![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Express%20%7C%20PostgreSQL%20%7C%20Recharts-blue)

---

## 🌟 Key Features

1. **Relational Database Schema (PostgreSQL)**
   - Normalized schema for `users`, `categories`, and `transactions`.
   - Aggregation queries, view definitions, and indexing for date/category queries.
   - Dual-mode database driver: seamlessly connects to PostgreSQL if available, with automatic transparent SQLite/Local DB fallback for zero-setup execution.

2. **Express & Node.js REST API**
   - RESTful endpoints for CRUD operations on transactions and categories.
   - Reporting API endpoints:
     - `/api/reports/summary`: Total income, total expenses, net savings balance, savings rate %.
     - `/api/reports/trends`: Monthly timeline grouped income vs expense data for line/area charts.
     - `/api/reports/category-breakdown`: Category spending distribution for pie/donut charts.
     - `/api/reports/budget-status`: Real-time category budget limits vs actual spend consumption.
     - `/api/reports/export-csv`: On-the-fly CSV transaction data export.
     - `/api/seed`: 1-click database reset and realistic seed data generator.

3. **Interactive React + Recharts Dashboard**
   - **KPI Metric Cards**: Real-time stats with cash flow indicators.
   - **Spending Trends Area Chart**: Recharts smooth gradients, interactive tooltips, toggleable series (Income, Expense, Savings).
   - **Category Donut Chart**: Recharts interactive pie breakdown with custom hover tooltips and legend lists.
   - **Income vs Expense Bar Chart**: Grouped monthly bar comparisons.
   - **Category Budget Tracking**: Real-time progress bars with status alerts (**On Track**, **Near Limit**, **Over Budget**).
   - **Transaction Management Table**: Search filter, timeframe presets, category filter, transaction type toggle, add/edit modal, pagination, and CSV export.

---

## 📁 Project Architecture

```
Project_2/
├── client/                     # React Frontend (Vite, Tailwind CSS, Recharts, Lucide-react)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx              # Header with logo, user selector, seed DB button
│   │   │   ├── FilterBar.jsx           # Date preset & category/type search filters
│   │   │   ├── MetricCards.jsx         # Summary KPI cards
│   │   │   ├── TrendsChart.jsx         # Recharts AreaChart spending trends
│   │   │   ├── CategoryChart.jsx       # Recharts Donut category breakdown
│   │   │   ├── IncomeVsExpenseChart.jsx# Recharts BarChart monthly comparison
│   │   │   ├── BudgetProgress.jsx      # Budget limit progress visualizer
│   │   │   ├── TransactionTable.jsx    # Interactive table with pagination & actions
│   │   │   ├── TransactionModal.jsx    # Add / Edit transaction dialog
│   │   │   └── CategoryModal.jsx       # Custom category & budget manager
│   │   ├── services/
│   │   │   └── api.js                  # Axios HTTP client
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
│
├── server/                     # Node.js + Express Backend
│   ├── db/
│   │   ├── schema.sql              # Relational PostgreSQL DDL schema & views
│   │   ├── seedData.js             # Initial user & transaction generator
│   │   └── db.js                   # Unified PostgreSQL + Fallback DB connector
│   ├── routes/
│   │   ├── users.js
│   │   ├── categories.js
│   │   ├── transactions.js
│   │   └── reports.js              # Aggregation query endpoints & CSV export
│   ├── index.js                    # Express app server entry point
│   └── package.json
└── README.md
```

---

## 📊 Database Schema (PostgreSQL)

```sql
-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    type VARCHAR(10) CHECK (type IN ('income', 'expense')) NOT NULL,
    icon VARCHAR(50) DEFAULT 'Tag',
    color VARCHAR(20) DEFAULT '#6B7280',
    budget_limit NUMERIC(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id INT REFERENCES categories(id) ON DELETE SET NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    type VARCHAR(10) CHECK (type IN ('income', 'expense')) NOT NULL,
    date DATE NOT NULL,
    description TEXT,
    payment_method VARCHAR(30) DEFAULT 'Card',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_transactions_user_date ON transactions(user_id, date);
CREATE INDEX idx_transactions_category ON transactions(category_id);
```

---

## 🚀 Quick Start Guide

### 1. Run Backend Server
```bash
cd server
npm install
npm start
```
*Backend runs on `http://localhost:5001`.*

### 2. Run Frontend Client
```bash
cd client
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`.*