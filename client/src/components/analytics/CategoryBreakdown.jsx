export function CategoryBreakdown({ items }) {
  if (items.length === 0) {
    return <p className="empty-state">No expenses recorded this month yet.</p>;
  }

  const max = Math.max(...items.map((item) => item.total));

  return (
    <div className="category-breakdown">
      {items.map((item) => (
        <div className="category-breakdown-row" key={item.name}>
          <div className="category-breakdown-label">
            <span>{item.name}</span>
            <span>{item.total.toFixed(2)}</span>
          </div>
          <div className="budget-bar-track">
            <div className="budget-bar-fill" style={{ width: `${(item.total / max) * 100}%`, background: 'var(--accent)' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
