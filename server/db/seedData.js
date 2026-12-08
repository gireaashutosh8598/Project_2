// Default Seed Data for Expense Tracker

const initialUsers = [
  { id: 1, name: "Alex Morgan", email: "alex@example.com", currency: "USD" },
  { id: 2, name: "Sarah Chen", email: "sarah@example.com", currency: "EUR" }
];

const initialCategories = [
  // Expense Categories
  { id: 1, user_id: 1, name: "Housing & Rent", type: "expense", icon: "Home", color: "#6366F1", budget_limit: 1800.00 },
  { id: 2, user_id: 1, name: "Groceries & Food", type: "expense", icon: "ShoppingCart", color: "#10B981", budget_limit: 600.00 },
  { id: 3, user_id: 1, name: "Dining Out", type: "expense", icon: "Utensils", color: "#F59E0B", budget_limit: 350.00 },
  { id: 4, user_id: 1, name: "Transportation", type: "expense", icon: "Car", color: "#3B82F6", budget_limit: 250.00 },
  { id: 5, user_id: 1, name: "Utilities & Bills", type: "expense", icon: "Zap", color: "#EC4899", budget_limit: 300.00 },
  { id: 6, user_id: 1, name: "Entertainment", type: "expense", icon: "Film", color: "#8B5CF6", budget_limit: 200.00 },
  { id: 7, user_id: 1, name: "Shopping", type: "expense", icon: "ShoppingBag", color: "#14B8A6", budget_limit: 400.00 },
  { id: 8, user_id: 1, name: "Healthcare", type: "expense", icon: "Activity", color: "#EF4444", budget_limit: 150.00 },
  
  // Income Categories
  { id: 9, user_id: 1, name: "Salary", type: "income", icon: "Briefcase", color: "#22C55E", budget_limit: 0.00 },
  { id: 10, user_id: 1, name: "Freelance", type: "income", icon: "Laptop", color: "#06B6D4", budget_limit: 0.00 },
  { id: 11, user_id: 1, name: "Investments", type: "income", icon: "TrendingUp", color: "#A855F7", budget_limit: 0.00 }
];

// Generate dynamic multi-month realistic transactions (last 6 months)
function generateTransactions() {
  const transactions = [];
  let idCounter = 1;
  const userId = 1;

  const today = new Date();
  
  // Helper to format YYYY-MM-DD
  const formatDate = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Generate for past 5 months + current month
  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const year = today.getFullYear();
    const month = today.getMonth() - monthOffset;
    const baseDate = new Date(year, month, 1);
    
    // Monthly Salary (on 1st of month)
    transactions.push({
      id: idCounter++,
      user_id: userId,
      category_id: 9, // Salary
      amount: 4500.00,
      type: "income",
      date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), 1)),
      description: "Monthly Primary Salary Direct Deposit",
      payment_method: "Bank Transfer"
    });

    // Freelance income (on 15th of month)
    if (monthOffset % 2 === 0) {
      transactions.push({
        id: idCounter++,
        user_id: userId,
        category_id: 10, // Freelance
        amount: 850.00,
        type: "income",
        date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), 15)),
        description: "UI/UX Design Consulting Project",
        payment_method: "Bank Transfer"
      });
    }

    // Housing Rent (on 2nd of month)
    transactions.push({
      id: idCounter++,
      user_id: userId,
      category_id: 1, // Housing
      amount: 1550.00,
      type: "expense",
      date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), 2)),
      description: "Apartment Monthly Rent Payment",
      payment_method: "Bank Transfer"
    });

    // Utilities (on 5th of month)
    transactions.push({
      id: idCounter++,
      user_id: userId,
      category_id: 5, // Utilities
      amount: 185.50 + (monthOffset * 10),
      type: "expense",
      date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), 5)),
      description: "Electric, Water & Internet Bill",
      payment_method: "Direct Debit"
    });

    // Groceries (weekly)
    [4, 11, 18, 25].forEach((day) => {
      transactions.push({
        id: idCounter++,
        user_id: userId,
        category_id: 2, // Groceries
        amount: Math.round((110 + Math.random() * 45) * 100) / 100,
        type: "expense",
        date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), Math.min(day, 28))),
        description: "Weekly Grocery Shopping at Whole Foods",
        payment_method: "Credit Card"
      });
    });

    // Dining Out (scattered)
    [6, 12, 19, 24].forEach((day) => {
      transactions.push({
        id: idCounter++,
        user_id: userId,
        category_id: 3, // Dining
        amount: Math.round((35 + Math.random() * 50) * 100) / 100,
        type: "expense",
        date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), Math.min(day, 28))),
        description: "Dinner & Drinks with Friends",
        payment_method: "Credit Card"
      });
    });

    // Transportation
    [8, 22].forEach((day) => {
      transactions.push({
        id: idCounter++,
        user_id: userId,
        category_id: 4, // Transport
        amount: Math.round((45 + Math.random() * 25) * 100) / 100,
        type: "expense",
        date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), Math.min(day, 28))),
        description: "Gas Station Fuel Refill",
        payment_method: "Debit Card"
      });
    });

    // Entertainment & Subscriptions
    transactions.push({
      id: idCounter++,
      user_id: userId,
      category_id: 6, // Entertainment
      amount: 45.00,
      type: "expense",
      date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), 10)),
      description: "Streaming Services (Netflix & Spotify)",
      payment_method: "Credit Card"
    });

    // Shopping
    transactions.push({
      id: idCounter++,
      user_id: userId,
      category_id: 7, // Shopping
      amount: Math.round((80 + Math.random() * 120) * 100) / 100,
      type: "expense",
      date: formatDate(new Date(baseDate.getFullYear(), baseDate.getMonth(), 16)),
      description: "Apparel & Electronics Purchase",
      payment_method: "Credit Card"
    });
  }

  return transactions;
}

module.exports = {
  initialUsers,
  initialCategories,
  generateTransactions
};
