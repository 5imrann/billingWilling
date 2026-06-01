import { formatPrice } from '../utils/formatPrice';

const PLACEHOLDER = 'https://via.placeholder.com/200x200?text=No+Image';

export default function CompareModal({ open, comparison, onClose, onRemove }) {
  if (!open) return null;
  const prices = comparison.map((p) => p.price);
  const best = Math.min(...prices);

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative max-h-[85vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg px-2 py-1 text-2xl leading-none text-slate-500 hover:bg-slate-100"
          aria-label="Close comparison"
        >
          ×
        </button>
        <h2 id="compare-modal-title" className="mb-1 text-xl font-bold text-slate-900">
          Compare products
        </h2>
        <p className="mb-6 text-sm text-slate-500">Lowest price in your selection is highlighted.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {comparison.map((product) => {
            const isBest = product.price === best;
            return (
              <div
                key={product.id}
                className={`relative rounded-xl border-2 p-4 ${
                  isBest
                    ? 'border-emerald-500 bg-gradient-to-b from-emerald-50 to-white shadow-md'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onRemove(product.id)}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-rose-500 text-sm font-bold text-white hover:bg-rose-600"
                  aria-label="Remove"
                >
                  ×
                </button>
                {isBest && (
                  <div className="absolute left-2 top-2 rounded-md bg-emerald-600 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-white">
                    Best price
                  </div>
                )}
                <img
                  src={product.image || PLACEHOLDER}
                  alt={product.title}
                  className="mb-3 mt-6 h-36 w-full rounded-lg object-cover"
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER;
                  }}
                />
                <h4 className="mb-2 line-clamp-2 font-semibold text-slate-900">{product.title}</h4>
                <p className="text-sm text-slate-700">
                  <strong>Price:</strong> {formatPrice(product.price)}
                </p>
                {product.rating != null && (
                  <p className="text-sm text-slate-700">
                    <strong>Rating:</strong> ⭐ {product.rating.toFixed(1)}/5
                  </p>
                )}
                {product.category && (
                  <p className="text-sm text-slate-700">
                    <strong>Category:</strong> {product.category}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
