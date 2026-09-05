const WIDTH = 560;
const HEIGHT = 220;
const PADDING = 28;

function buildPoints(values, max) {
  const step = values.length > 1 ? (WIDTH - PADDING * 2) / (values.length - 1) : 0;
  return values.map((value, index) => {
    const x = PADDING + step * index;
    const y = max > 0 ? HEIGHT - PADDING - (value / max) * (HEIGHT - PADDING * 2) : HEIGHT - PADDING;
    return { x, y };
  });
}

function toPolyline(points) {
  return points.map((p) => `${p.x},${p.y}`).join(' ');
}

export function TrendChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.income), ...data.map((d) => d.expenses));
  const incomePoints = buildPoints(
    data.map((d) => d.income),
    max
  );
  const expensePoints = buildPoints(
    data.map((d) => d.expenses),
    max
  );
  const baselineY = HEIGHT - PADDING;

  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Income vs expenses trend">
        <line x1={PADDING} y1={baselineY} x2={WIDTH - PADDING} y2={baselineY} stroke="var(--border)" strokeWidth="1" />
        <polyline points={toPolyline(incomePoints)} fill="none" stroke="var(--success)" strokeWidth="2.5" />
        <polyline points={toPolyline(expensePoints)} fill="none" stroke="var(--danger)" strokeWidth="2.5" />
        {incomePoints.map((p, i) => (
          <circle key={`income-${data[i].label}`} cx={p.x} cy={p.y} r="3" fill="var(--success)" />
        ))}
        {expensePoints.map((p, i) => (
          <circle key={`expense-${data[i].label}`} cx={p.x} cy={p.y} r="3" fill="var(--danger)" />
        ))}
        {data.map((d, i) => (
          <text
            key={d.label}
            x={incomePoints[i].x}
            y={HEIGHT - 6}
            fontSize="11"
            fill="var(--text-muted)"
            textAnchor="middle"
          >
            {d.label}
          </text>
        ))}
      </svg>
      <div className="chart-legend">
        <span>
          <span className="legend-dot legend-dot-income" /> Income
        </span>
        <span>
          <span className="legend-dot legend-dot-expense" /> Expenses
        </span>
      </div>
    </div>
  );
}
