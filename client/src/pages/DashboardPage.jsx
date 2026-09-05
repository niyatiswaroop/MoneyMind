import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';
import { AddTransactionModal } from '../components/transactions/AddTransactionModal.jsx';
import { TrendChart } from '../components/dashboard/TrendChart.jsx';
import { paymentMethodLabel } from '../utils/currency.js';

export function DashboardPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [modalMode, setModalMode] = useState(null);

  async function load() {
    const [{ categories: categoriesData }, summaryData] = await Promise.all([
      api.get('/categories'),
      api.get('/dashboard/summary'),
    ]);
    setCategories(categoriesData);
    setSummary(summaryData);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function handleCreateTransaction(payload) {
    await api.post('/transactions', payload);
    setModalMode(null);
    await load();
  }

  const firstName = user?.name || user?.email?.split('@')[0];

  return (
    <div className="page">
      <div className="dashboard-hero">
        <h1>
          Hey {firstName}. <br />
          <span className="accent-serif">Here's</span> your money.
        </h1>
        <p className="subtitle">Here's your financial overview for this month.</p>
        <div className="hero-actions">
          <button type="button" className="button-sm" onClick={() => setModalMode('manual')}>
            + Add Transaction
          </button>
          <button type="button" className="secondary button-sm" onClick={() => setModalMode('receipt')}>
            Upload Receipt
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {summary && (
        <>
          <div className="stat-row">
            <div className="stat-tile">
              <div className="stat-label">Total Income</div>
              <div className="stat-value positive">{summary.totalIncome.toFixed(2)}</div>
              <div className="stat-sub">This month's income</div>
            </div>
            <div className="stat-tile">
              <div className="stat-label">Total Expenses</div>
              <div className="stat-value negative">{summary.totalExpenses.toFixed(2)}</div>
              <div className="stat-sub">This month's expenses</div>
            </div>
            <div className="stat-tile">
              <div className="stat-label">Net Savings</div>
              <div className={`stat-value ${summary.netSavings >= 0 ? 'positive' : 'negative'}`}>
                {summary.netSavings.toFixed(2)}
              </div>
              <div className="stat-sub">Savings rate: {summary.savingsRate.toFixed(1)}%</div>
            </div>
            <div className="stat-tile">
              <div className="stat-label">Budget Used</div>
              <div className="stat-value">{summary.budget.percent.toFixed(1)}%</div>
              <div className="stat-sub">
                {summary.budget.used.toFixed(2)} of {summary.budget.total.toFixed(2)} budget
              </div>
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="card">
              <div className="panel-title">Income vs Expenses</div>
              <p className="panel-subtitle">Monthly comparison for the last 6 months</p>
              <TrendChart data={summary.monthlyTrend} />
            </div>

            <div className="card">
              <div className="panel-title">Budget Overview</div>
              <p className="panel-subtitle">Current month spending by category</p>
              {summary.budget.total > 0 ? (
                <>
                  <div className="budget-bar-track">
                    <div
                      className={`budget-bar-fill${summary.budget.percent >= 100 ? ' over' : summary.budget.percent >= 80 ? ' warn' : ''}`}
                      style={{ width: `${Math.min(100, summary.budget.percent)}%` }}
                    />
                  </div>
                  <p className="stat-sub" style={{ marginTop: 8 }}>
                    {summary.budget.used.toFixed(2)} of {summary.budget.total.toFixed(2)} used
                  </p>
                </>
              ) : (
                <p className="empty-state">No budgets set yet. Create budgets to track your spending!</p>
              )}
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div className="panel-title">Recent Transactions</div>
            <p className="panel-subtitle">Your most recent spending activity</p>
            {summary.recentTransactions.length === 0 ? (
              <p className="empty-state">No transactions yet. Add your first transaction to see it here!</p>
            ) : (
              <div className="recent-list">
                {summary.recentTransactions.map((tx) => (
                  <div className="recent-row" key={tx.id}>
                    <div className="recent-row-main">
                      <span className="recent-row-note">{tx.note || tx.category?.name}</span>
                      <span className="recent-row-meta">
                        {paymentMethodLabel(tx.paymentMethod)} · {tx.date.slice(0, 10)}
                      </span>
                    </div>
                    <span className={`badge ${tx.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                      {tx.type === 'INCOME' ? '+' : '−'}
                      {Number(tx.amount).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {modalMode && (
        <AddTransactionModal
          categories={categories}
          initialMode={modalMode}
          onSubmit={handleCreateTransaction}
          onClose={() => setModalMode(null)}
        />
      )}
    </div>
  );
}
