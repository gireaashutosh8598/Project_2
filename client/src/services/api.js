import axios from 'axios';

const API_BASE = '/api';

export const fetchHealth = async () => {
  const res = await axios.get(`${API_BASE}/health`);
  return res.data;
};

export const fetchUsers = async () => {
  const res = await axios.get(`${API_BASE}/users`);
  return res.data;
};

export const fetchCategories = async (userId = 1) => {
  const res = await axios.get(`${API_BASE}/categories`, { params: { userId } });
  return res.data;
};

export const createCategory = async (data) => {
  const res = await axios.post(`${API_BASE}/categories`, data);
  return res.data;
};

export const updateCategory = async (id, data) => {
  const res = await axios.put(`${API_BASE}/categories/${id}`, data);
  return res.data;
};

export const deleteCategory = async (id) => {
  const res = await axios.delete(`${API_BASE}/categories/${id}`);
  return res.data;
};

export const fetchTransactions = async (params = {}) => {
  const res = await axios.get(`${API_BASE}/transactions`, { params });
  return res.data;
};

export const createTransaction = async (data) => {
  const res = await axios.post(`${API_BASE}/transactions`, data);
  return res.data;
};

export const updateTransaction = async (id, data) => {
  const res = await axios.put(`${API_BASE}/transactions/${id}`, data);
  return res.data;
};

export const deleteTransaction = async (id) => {
  const res = await axios.delete(`${API_BASE}/transactions/${id}`);
  return res.data;
};

// Report Endpoints
export const fetchSummaryReport = async (params = {}) => {
  const res = await axios.get(`${API_BASE}/reports/summary`, { params });
  return res.data;
};

export const fetchTrendsReport = async (params = {}) => {
  const res = await axios.get(`${API_BASE}/reports/trends`, { params });
  return res.data;
};

export const fetchCategoryBreakdownReport = async (params = {}) => {
  const res = await axios.get(`${API_BASE}/reports/category-breakdown`, { params });
  return res.data;
};

export const fetchBudgetStatusReport = async (params = {}) => {
  const res = await axios.get(`${API_BASE}/reports/budget-status`, { params });
  return res.data;
};

export const seedDatabase = async () => {
  const res = await axios.post(`${API_BASE}/seed`);
  return res.data;
};

export const getExportCsvUrl = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return `${API_BASE}/reports/export-csv?${query}`;
};
