import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { PAYMENT_METHODS, paymentMethodLabel } from '../utils/currency.js';

const TYPES = ['EXPENSE', 'INCOME'];
const FREQUENCIES = ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'];

function defaultForm() {
  return {
    categoryId: '',
    amount: '',
    type: TYPES[0],
    paymentMethod: 'CASH',
    frequency: 'MONTHLY',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '',
    note: '',
  };
}

export function RecurringPage() {
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(defaultForm());
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    const [{ categories: categoriesData }, { recurringTemplates }] = await Promise.all([
      api.get('/categories'),
      api.get('/recurring'),
    ]);
    setCategories(categoriesData);
    setTemplates(recurringTemplates);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  function resetForm() {
    setForm(defaultForm());
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const payload = { ...form, amount: Number(form.amount), endDate: form.endDate || null };
    try {
      if (editingId) {
        await api.put(`/recurring/${editingId}`, payload);
      } else {
        await api.post('/recurring', payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEdit(template) {
    setEditingId(template.id);
    setForm({
      categoryId: template.categoryId,
      amount: template.amount,
      type: template.type,
      paymentMethod: template.paymentMethod,
      frequency: template.frequency,
      startDate: template.startDate.slice(0, 10),
      endDate: template.endDate ? template.endDate.slice(0, 10) : '',
      note: template.note || '',
    });
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.del(`/recurring/${id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const hasCategories = categories.length > 0;

  return (
    <div className="page">
      <h1>Recurring Transactions</h1>
      <p className="panel-subtitle">
        Set up a template once — matching transactions are generated automatically as their due dates arrive.
      </p>

      {!hasCategories && <p className="card">Add at least one category before creating a recurring template.</p>}

      <form onSubmit={handleSubmit} className="card">
        <div className="form-row">
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            required
          >
            <option value="">Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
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
          <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
            {FREQUENCIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
          />
          <input
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            required
            title="Start date"
          />
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            title="End date (optional)"
          />
          <input
            placeholder="Note (optional)"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            style={{ flex: 1 }}
          />
        </div>
        <div className="form-row" style={{ marginBottom: 0 }}>
          <button type="submit" disabled={!hasCategories}>
            {editingId ? 'Save' : 'Add recurring transaction'}
          </button>
          {editingId && (
            <button type="button" className="secondary" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
        {error && <p className="error">{error}</p>}
      </form>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Payment Method</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Frequency</th>
              <th>Starts</th>
              <th>Ends</th>
              <th>Last generated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {templates.map((template) => (
              <tr key={template.id}>
                <td>{template.category?.name}</td>
                <td>
                  <span className="badge badge-neutral">{paymentMethodLabel(template.paymentMethod)}</span>
                </td>
                <td>
                  <span className={`badge ${template.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                    {template.type}
                  </span>
                </td>
                <td>{Number(template.amount).toFixed(2)}</td>
                <td>
                  <span className="badge badge-neutral">{template.frequency}</span>
                </td>
                <td>{template.startDate.slice(0, 10)}</td>
                <td>{template.endDate ? template.endDate.slice(0, 10) : '—'}</td>
                <td>{template.lastGeneratedDate ? template.lastGeneratedDate.slice(0, 10) : 'Not yet'}</td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="secondary" onClick={() => handleEdit(template)}>
                    Edit
                  </button>
                  <button type="button" className="secondary" onClick={() => handleDelete(template.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {templates.length === 0 && (
              <tr>
                <td colSpan={9}>No recurring transactions yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
