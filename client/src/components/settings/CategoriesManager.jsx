import { useEffect, useState } from 'react';
import { api } from '../../api/client';

const TYPES = ['EXPENSE', 'INCOME'];

export function CategoriesManager() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [type, setType] = useState(TYPES[0]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    const { categories: data } = await api.get('/categories');
    setCategories(data);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  function resetForm() {
    setName('');
    setType(TYPES[0]);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, { name, type });
      } else {
        await api.post('/categories', { name, type });
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEdit(category) {
    setEditingId(category.id);
    setName(category.name);
    setType(category.type);
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.del(`/categories/${id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="card">
        <div className="form-row">
          <input
            placeholder="Category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <button type="submit">{editingId ? 'Save' : 'Add category'}</button>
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
              <th>Name</th>
              <th>Type</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{category.name}</td>
                <td>
                  <span className={`badge ${category.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                    {category.type}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="secondary" onClick={() => handleEdit(category)}>
                    Edit
                  </button>
                  <button type="button" className="secondary" onClick={() => handleDelete(category.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={3}>No categories yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
