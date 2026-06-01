export default function Navbar({
  viewMode,
  onSetView,
  wishlistCount,
  compareCount,
  onToggleCompare,
}) {
  return (
    <nav
      className="sticky top-0 z-[100] border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md"
      aria-label="Main"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        <div className="text-lg font-bold tracking-tight text-indigo-700" aria-hidden>
          💰 BillingWilling
        </div>
        <ul className="flex list-none items-center gap-4 sm:gap-8">
          <li>
            <button
              type="button"
              onClick={() => onSetView('all')}
              className={`font-medium transition-colors ${
                viewMode === 'all'
                  ? 'font-semibold text-indigo-700'
                  : 'text-slate-700 hover:text-indigo-600'
              }`}
            >
              Dashboard
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onSetView('wishlist')}
              className={`font-medium transition-colors ${
                viewMode === 'wishlist'
                  ? 'font-semibold text-indigo-700'
                  : 'text-slate-700 hover:text-indigo-600'
              }`}
            >
              Wishlist{' '}
              <span
                className="ml-1 inline-flex h-[1.35rem] min-w-[1.35rem] items-center justify-center rounded-full bg-red-500 px-1.5 text-[0.72rem] font-bold text-white"
                aria-live="polite"
              >
                {wishlistCount}
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={onToggleCompare}
              className="font-medium text-slate-700 transition-colors hover:text-indigo-600"
            >
              Compare{' '}
              <span
                className="ml-1 inline-flex h-[1.35rem] min-w-[1.35rem] items-center justify-center rounded-full bg-teal-600 px-1.5 text-[0.72rem] font-bold text-white"
                aria-live="polite"
              >
                {compareCount}
              </span>
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
