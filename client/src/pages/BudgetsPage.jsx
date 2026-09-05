import { useEffect, useState } from 'react';
import { api } from '../api/client';

function currentPeriod() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function periodLabel(period) {
  const [year, month] = period.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

function barClassName(percent) {
  if (percent >= 100) return 'budget-bar-fill over';
  if (percent >= 80) return 'budget-bar-fill warn';
  return 'budget-bar-fill';
}

export function BudgetsPage() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const period = currentPeriod();

  async function load() {
    const [{ categories: categoriesData }, { budgets: budgetsData }] = await Promise.all([
      api.get('/categories'),
      api.get('/budgets', { period }),
    ]);
    setCategories(categoriesData.filter((c) => c.type === 'EXPENSE'));
    setBudgets(budgetsData);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    try {
      await api.post('/budgets', { categoryId, amount: Number(amount), period });
      setCategoryId('');
      setAmount('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.del(`/budgets/${id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const budgetedCategoryIds = new Set(budgets.map((b) => b.categoryId));
  const availableCategories = categories.filter((c) => !budgetedCategoryIds.has(c.id));

  return (
    <div className="page">
      <h1>Budget</h1>
      <p className="panel-subtitle">Set a monthly limit per category for {periodLabel(period)}.</p>

      {categories.length === 0 && (
        <p className="card">Add at least one expense category before creating a budget.</p>
      )}

      <form onSubmit={handleSubmit} className="card">
        <div className="form-row" style={{ marginBottom: 0 }}>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="">Category</option>
            {availableCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Monthly limit"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <button type="submit" disabled={availableCategories.length === 0}>
            Add budget
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>

      {budgets.length === 0 ? (
        <p className="empty-state">No budgets set yet for this month.</p>
      ) : (
        <div className="budget-list">
          {budgets.map((budget) => (
            <div className="card budget-item" key={budget.id}>
              <div className="budget-item-header">
                <span className="panel-title">{budget.category?.name}</span>
                <button type="button" className="secondary" onClick={() => handleDelete(budget.id)}>
                  Delete
                </button>
              </div>
              <div className="budget-bar-track">
                <div className={barClassName(budget.percent)} style={{ width: `${Math.min(100, budget.percent)}%` }} />
              </div>
              <p className="stat-sub" style={{ marginTop: 8 }}>
                {budget.spent.toFixed(2)} of {Number(budget.amount).toFixed(2)} used ({budget.percent.toFixed(0)}%)
                {budget.percent >= 100 && <span className="badge badge-expense" style={{ marginLeft: 8 }}>Over budget</span>}
                {budget.percent >= 80 && budget.percent < 100 && (
                  <span className="badge badge-neutral" style={{ marginLeft: 8 }}>Near limit</span>
                )}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
