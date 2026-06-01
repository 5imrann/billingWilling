import { formatPrice } from '../utils/formatPrice';

export default function StatsCards({ total, avg, lowest, highest }) {
  const cards = [
    { label: 'In view', value: String(total) },
    { label: 'Average (INR)', value: formatPrice(avg) },
    { label: 'Lowest (INR)', value: formatPrice(lowest) },
    { label: 'Highest (INR)', value: formatPrice(highest) },
  ];
  return (
    <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Summary for current list">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-xl bg-white p-6 text-center shadow-md transition hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="mb-1 text-2xl font-bold tabular-nums text-indigo-700">{c.value}</div>
          <div className="text-sm text-slate-500">{c.label}</div>
        </div>
      ))}
    </section>
  );
}
