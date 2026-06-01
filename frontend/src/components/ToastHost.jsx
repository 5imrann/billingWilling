export default function ToastHost({ toasts }) {
  const styles = {
    success: 'bg-gradient-to-br from-emerald-600 to-emerald-800',
    warning: 'bg-gradient-to-br from-amber-600 to-amber-800',
    error: 'bg-gradient-to-br from-red-600 to-red-900',
    info: 'bg-slate-800',
  };

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[2000] flex flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`max-w-[min(420px,calc(100vw-2rem))] min-w-[260px] rounded-xl px-4 py-3 text-sm text-white shadow-xl ${styles[t.variant] || styles.info}`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
