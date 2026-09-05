const WIDTH = 560;
const HEIGHT = 220;
const PADDING = 28;

export function BalanceTrendChart({ data }) {
  const values = data.map((d) => d.balance);
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const range = max - min || 1;

  const step = data.length > 1 ? (WIDTH - PADDING * 2) / (data.length - 1) : 0;
  const points = data.map((d, i) => {
    const x = PADDING + step * i;
    const y = HEIGHT - PADDING - ((d.balance - min) / range) * (HEIGHT - PADDING * 2);
    return { x, y };
  });
  const zeroY = HEIGHT - PADDING - ((0 - min) / range) * (HEIGHT - PADDING * 2);
  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <svg width="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Net balance trend">
      <line x1={PADDING} y1={zeroY} x2={WIDTH - PADDING} y2={zeroY} stroke="var(--border)" strokeWidth="1" />
      <polyline points={polyline} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
      {points.map((p, i) => (
        <circle key={data[i].label} cx={p.x} cy={p.y} r="3" fill="var(--accent)" />
      ))}
      {data.map((d, i) => (
        <text key={d.label} x={points[i].x} y={HEIGHT - 6} fontSize="11" fill="var(--text-muted)" textAnchor="middle">
          {d.label}
        </text>
      ))}
    </svg>
  );
}
