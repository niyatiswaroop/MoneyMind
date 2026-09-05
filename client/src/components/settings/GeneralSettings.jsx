import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD'];

export function GeneralSettings() {
  const { user, updateProfile, changePassword, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [currency, setCurrency] = useState(user?.currency || 'USD');
  const [currencyStatus, setCurrencyStatus] = useState('');
  const [currencyError, setCurrencyError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  async function handleCurrencySubmit(event) {
    event.preventDefault();
    setCurrencyError('');
    setCurrencyStatus('');
    try {
      await updateProfile({ currency });
      setCurrencyStatus('Saved.');
    } catch (err) {
      setCurrencyError(err.message);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordStatus('');
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPasswordStatus('Password updated.');
    } catch (err) {
      setPasswordError(err.message);
    }
  }

  async function handleDelete(event) {
    event.preventDefault();
    setDeleteError('');
    try {
      await deleteAccount(deletePassword);
      navigate('/login');
    } catch (err) {
      setDeleteError(err.message);
    }
  }

  return (
    <div>
      <div className="card">
        <div className="panel-title">Currency</div>
        <p className="panel-subtitle">Used for display formatting across the app.</p>
        <form onSubmit={handleCurrencySubmit} className="form-row" style={{ marginBottom: 0 }}>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="submit">Save</button>
          {currencyStatus && <span className="stat-sub">{currencyStatus}</span>}
        </form>
        {currencyError && <p className="error">{currencyError}</p>}
      </div>

      <div className="card">
        <div className="panel-title">Change password</div>
        <p className="panel-subtitle">Update the password used to log in.</p>
        <form onSubmit={handlePasswordSubmit}>
          <div className="form-row">
            <input
              type="password"
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="New password (min 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
            />
            <button type="submit">Update password</button>
          </div>
          {passwordStatus && <p className="stat-sub">{passwordStatus}</p>}
          {passwordError && <p className="error">{passwordError}</p>}
        </form>
      </div>

      <div className="card danger-zone">
        <div className="panel-title">Delete account</div>
        <p className="panel-subtitle">
          Permanently deletes your account and all accounts, categories, transactions, and budgets. This can't be
          undone.
        </p>
        {!confirmingDelete ? (
          <button type="button" className="danger-button" onClick={() => setConfirmingDelete(true)}>
            Delete my account
          </button>
        ) : (
          <form onSubmit={handleDelete} className="form-row" style={{ marginBottom: 0 }}>
            <input
              type="password"
              placeholder="Confirm your password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              required
            />
            <button type="submit" className="danger-button">
              Confirm delete
            </button>
            <button type="button" className="secondary" onClick={() => setConfirmingDelete(false)}>
              Cancel
            </button>
          </form>
        )}
        {deleteError && <p className="error">{deleteError}</p>}
      </div>
    </div>
  );
}
