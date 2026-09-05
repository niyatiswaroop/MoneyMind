import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { AddTransactionModal } from '../components/transactions/AddTransactionModal.jsx';
import { PAYMENT_METHODS, paymentMethodLabel } from '../utils/currency.js';

const EMPTY_FILTERS = {
  categoryId: '',
  paymentMethod: '',
  from: '',
  to: '',
  minAmount: '',
  maxAmount: '',
  keyword: '',
};

export function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [addMode, setAddMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  async function loadReferenceData() {
    const { categories: categoriesData } = await api.get('/categories');
    setCategories(categoriesData);
  }

  async function loadTransactions(activeFilters = filters) {
    const { transactions: data } = await api.get('/transactions', activeFilters);
    setTransactions(data);
  }

  useEffect(() => {
    Promise.all([loadReferenceData(), loadTransactions()]).catch((err) => setError(err.message));
  }, []);

  const editingTransaction = transactions.find((tx) => tx.id === editingId) || null;

  async function handleCreate(payload) {
    await api.post('/transactions', payload);
    setAddMode(null);
    await loadTransactions();
  }

  async function handleUpdate(payload) {
    await api.put(`/transactions/${editingId}`, payload);
    setEditingId(null);
    await loadTransactions();
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.del(`/transactions/${id}`);
      await loadTransactions();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleFilterSubmit(event) {
    event.preventDefault();
    setError('');
    try {
      await loadTransactions(filters);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleFilterReset() {
    setFilters(EMPTY_FILTERS);
    await loadTransactions(EMPTY_FILTERS);
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Transactions</h1>
        <div className="hero-actions">
          <button type="button" className="button-sm" onClick={() => setAddMode('manual')}>
            + Add Transaction
          </button>
          <button type="button" className="secondary button-sm" onClick={() => setAddMode('receipt')}>
            Upload Receipt
          </button>
        </div>
      </div>

      <form onSubmit={handleFilterSubmit} className="card">
        <div className="form-row">
          <select
            value={filters.categoryId}
            onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={filters.paymentMethod}
            onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
          >
            <option value="">All payment methods</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={filters.from}
            onChange={(e) => setFilters({ ...filters, from: e.target.value })}
          />
          <input
            type="date"
            value={filters.to}
            onChange={(e) => setFilters({ ...filters, to: e.target.value })}
          />
        </div>
        <div className="form-row">
          <input
            type="number"
            placeholder="Min amount"
            value={filters.minAmount}
            onChange={(e) => setFilters({ ...filters, minAmount: e.target.value })}
          />
          <input
            type="number"
            placeholder="Max amount"
            value={filters.maxAmount}
            onChange={(e) => setFilters({ ...filters, maxAmount: e.target.value })}
          />
          <input
            placeholder="Keyword"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            style={{ flex: 1 }}
          />
          <button type="submit">Filter</button>
          <button type="button" className="secondary" onClick={handleFilterReset}>
            Reset
          </button>
        </div>
      </form>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Payment Method</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Note</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td>{tx.date.slice(0, 10)}</td>
                <td>{tx.category?.name}</td>
                <td>
                  <span className="badge badge-neutral">{paymentMethodLabel(tx.paymentMethod)}</span>
                </td>
                <td>
                  <span className={`badge ${tx.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                    {tx.type}
                  </span>
                </td>
                <td>
                  {tx.type === 'INCOME' ? '+' : '−'}
                  {Number(tx.amount).toFixed(2)}
                </td>
                <td>{tx.note}</td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="secondary" onClick={() => setEditingId(tx.id)}>
                    Edit
                  </button>
                  <button type="button" className="secondary" onClick={() => handleDelete(tx.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan={7}>No transactions found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {error && <p className="error">{error}</p>}

      {addMode && (
        <AddTransactionModal
          categories={categories}
          initialMode={addMode}
          onSubmit={handleCreate}
          onClose={() => setAddMode(null)}
        />
      )}

      {editingTransaction && (
        <AddTransactionModal
          categories={categories}
          initialValues={{
            categoryId: editingTransaction.categoryId,
            amount: editingTransaction.amount,
            type: editingTransaction.type,
            paymentMethod: editingTransaction.paymentMethod,
            date: editingTransaction.date.slice(0, 10),
            note: editingTransaction.note || '',
          }}
          submitLabel="Save"
          onSubmit={handleUpdate}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}
