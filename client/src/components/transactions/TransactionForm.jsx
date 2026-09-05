import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { currencySymbol, PAYMENT_METHODS } from '../../utils/currency.js';

function defaultValues(overrides) {
  return {
    categoryId: '',
    amount: '',
    type: 'EXPENSE',
    paymentMethod: 'CASH',
    date: new Date().toISOString().slice(0, 10),
    note: '',
    ...overrides,
  };
}

export function TransactionForm({ categories, initialValues, onSubmit, onCancel, submitLabel = 'Add Transaction' }) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => defaultValues(initialValues));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const symbol = currencySymbol(user?.currency);

  const hasCategories = categories.length > 0;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({ ...form, amount: Number(form.amount) });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {!hasCategories && (
        <p className="empty-state" style={{ marginBottom: 12 }}>
          Add at least one category before creating transactions.
        </p>
      )}

      <div className="type-toggle-row">
        <div>
          <div className="type-toggle-title">Transaction Type</div>
          <div className="type-toggle-subtitle">
            {form.type === 'EXPENSE' ? 'Money going out' : 'Money coming in'}
          </div>
        </div>
        <div className="type-toggle-switch">
          <span className={form.type === 'EXPENSE' ? 'is-active expense' : ''}>Expense</span>
          <label className="switch">
            <input
              type="checkbox"
              checked={form.type === 'INCOME'}
              onChange={(e) => setForm({ ...form, type: e.target.checked ? 'INCOME' : 'EXPENSE' })}
            />
            <span className="switch-slider" />
          </label>
          <span className={form.type === 'INCOME' ? 'is-active income' : ''}>Income</span>
        </div>
      </div>

      <div className="form-field">
        <label>Amount ({symbol})</label>
        <div className="amount-input">
          <span className="amount-input-symbol">{symbol}</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="form-field">
        <label>Description</label>
        <input
          placeholder="Enter transaction description"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
        />
      </div>

      <div className="form-row">
        <div className="form-field" style={{ flex: 1 }}>
          <label>Category</label>
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            required
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-field" style={{ flex: 1 }}>
          <label>Payment Method</label>
          <select
            value={form.paymentMethod}
            onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label>Date</label>
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          required
        />
      </div>

      {error && <p className="error">{error}</p>}

      <div className="form-row" style={{ marginBottom: 0, justifyContent: 'flex-end' }}>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" disabled={!hasCategories || submitting}>
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
