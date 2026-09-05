import { useState } from 'react';
import { TransactionForm } from './TransactionForm.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { currencySymbol } from '../../utils/currency.js';

export function AddTransactionModal({
  categories,
  onSubmit,
  onClose,
  initialMode = 'manual',
  initialValues,
  submitLabel = 'Add Transaction',
}) {
  const { user } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const isEditing = Boolean(initialValues);

  return (
    <div className="modal-overlay">
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <h1>
            <span className="modal-currency-icon">{currencySymbol(user?.currency)}</span>
            {isEditing ? 'Edit Transaction' : 'Add New Transaction'}
          </h1>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {mode === 'manual' ? (
          <>
            <p className="subtitle">Enter details for the new transaction</p>
            <TransactionForm
              categories={categories}
              initialValues={initialValues}
              onSubmit={onSubmit}
              onCancel={onClose}
              submitLabel={submitLabel}
            />
            {!isEditing && (
              <p className="auth-footer">
                <button type="button" className="link-button" onClick={() => setMode('receipt')}>
                  Post a receipt instead
                </button>
              </p>
            )}
          </>
        ) : (
          <>
            <p className="subtitle">Snap or upload a receipt and we'll fill this in for you.</p>
            <div className="receipt-drop">
              <input type="file" accept="image/*" disabled />
              <p className="empty-state">
                Receipt scanning (OCR) is coming in a later phase — not implemented yet.
              </p>
            </div>
            <div className="form-row" style={{ marginTop: 16, marginBottom: 0 }}>
              <button type="button" className="secondary" onClick={() => setMode('manual')}>
                ← Enter manually instead
              </button>
              <button type="button" className="secondary" onClick={onClose}>
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
