import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';

export function NameGateModal() {
  const { updateName } = useAuth();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await updateName(name);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h1>
          What should we <span className="accent-serif">call</span> you?
        </h1>
        <p className="subtitle">We'll use this to greet you around the app.</p>
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            required
          />
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={submitting || !name.trim()}>
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
