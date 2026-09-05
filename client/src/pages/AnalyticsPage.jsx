import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { CategoryBreakdown } from '../components/analytics/CategoryBreakdown.jsx';
import { BalanceTrendChart } from '../components/analytics/BalanceTrendChart.jsx';

function startOfMonthISO() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
}

function startOfNextMonthISO() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString().slice(0, 10);
}

export function AnalyticsPage() {
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [balanceTrend, setBalanceTrend] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const [{ transactions }, summary] = await Promise.all([
        api.get('/transactions', { from: startOfMonthISO(), to: startOfNextMonthISO() }),
        api.get('/dashboard/summary'),
      ]);

      const totalsByCategory = new Map();
      transactions
        .filter((tx) => tx.type === 'EXPENSE')
        .forEach((tx) => {
          const name = tx.category?.name || 'Uncategorized';
          totalsByCategory.set(name, (totalsByCategory.get(name) || 0) + Number(tx.amount));
        });
      const sorted = Array.from(totalsByCategory.entries())
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => b.total - a.total);
      setCategoryTotals(sorted);

      let running = 0;
      const trend = summary.monthlyTrend.map((month) => {
        running += month.income - month.expenses;
        return { label: month.label, balance: running };
      });
      setBalanceTrend(trend);
    }

    load().catch((err) => setError(err.message));
  }, []);

  return (
    <div className="page">
      <h1>Analytics</h1>
      <p className="panel-subtitle">A closer look at where your money goes.</p>

      {error && <p className="error">{error}</p>}

      <div className="dashboard-grid">
        <div className="card">
          <div className="panel-title">Spending by Category</div>
          <p className="panel-subtitle">This month's expenses, highest first</p>
          <CategoryBreakdown items={categoryTotals} />
        </div>

        <div className="card">
          <div className="panel-title">Net Balance Trend</div>
          <p className="panel-subtitle">Cumulative income minus expenses, last 6 months</p>
          {balanceTrend.length > 0 && <BalanceTrendChart data={balanceTrend} />}
        </div>
      </div>
    </div>
  );
}
