export default function Sparkline({ history, width = 200, height = 48 }) {
  if (!history || history.length < 2) return null;
  const prices = history.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const pad = 2;
  const w = width - pad * 2;
  const h = height - pad * 2;
  const pts = history.map((p, i) => {
    const x = pad + (i / (history.length - 1)) * w;
    const norm = max === min ? 0.5 : (p.price - min) / (max - min);
    const y = pad + h - norm * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg
      className="block w-full text-indigo-500"
      viewBox={`0 0 ${width} ${height}`}
      height={height}
      preserveAspectRatio="none"
      aria-hidden
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts.join(' ')}
      />
    </svg>
  );
}
