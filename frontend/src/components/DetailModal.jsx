import Sparkline from './Sparkline';
import { formatPrice } from '../utils/formatPrice';

const PLACEHOLDER = 'https://via.placeholder.com/400x400?text=No+Image';

export default function DetailModal({
  open,
  loading,
  product,
  inWishlist,
  onClose,
  onTrack,
  onWishlistToggle,
  bannerText,
  notFound,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg px-2 py-1 text-2xl leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          aria-label="Close details"
        >
          ×
        </button>
        <h2 id="detail-modal-title" className="visually-hidden">
          Product details
        </h2>

        {loading && <p className="text-slate-600">Loading latest price and history…</p>}

        {!loading && notFound && (
          <p className="py-8 text-center font-medium text-amber-800">Product not found.</p>
        )}

        {!loading && !notFound && bannerText && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">{bannerText}</p>
        )}

        {!loading && product && (
          <div className="grid gap-8 md:grid-cols-2">
            <img
              src={product.image || PLACEHOLDER}
              alt={product.title}
              className="w-full rounded-xl object-cover"
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER;
              }}
            />
            <div>
              <h3 className="mb-3 text-xl font-bold text-slate-900 sm:text-2xl">{product.title}</h3>
              <div className="mb-3 flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-bold text-indigo-700">{formatPrice(product.price)}</span>
                {product.previousPrice && product.previousPrice > product.price && (
                  <span className="text-base text-slate-400 line-through">
                    Was {formatPrice(product.previousPrice)}
                  </span>
                )}
              </div>
              {product.rating != null && (
                <p className="mb-3 text-amber-600">
                  ⭐ {product.rating.toFixed(1)}/5 ({product.reviews || 0} reviews)
                </p>
              )}
              {product.category && (
                <p className="mb-2 text-slate-700">
                  <strong>Category:</strong> {product.category}
                </p>
              )}
              {product.description && (
                <p className="mb-6 leading-relaxed text-slate-600">{product.description}</p>
              )}

              {product.priceHistory?.length > 0 && (
                <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h4 className="mb-2 text-sm font-semibold text-slate-700">Recent price trend</h4>
                  <Sparkline history={product.priceHistory} />
                  <p className="mt-1 text-xs text-slate-500">Mock 15-day history for demo purposes.</p>
                </div>
              )}

              {Array.isArray(product.retailers) && product.retailers.length > 0 && (
                <RetailerBlock product={product} />
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onTrack}
                  className="flex-1 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-700 py-3 font-semibold text-white shadow-md hover:shadow-lg"
                >
                  🔔 Track price
                </button>
                <button
                  type="button"
                  onClick={onWishlistToggle}
                  className={`flex-1 rounded-lg border-2 py-3 font-semibold transition ${
                    inWishlist
                      ? 'border-rose-400 bg-rose-500 text-white'
                      : 'border-slate-200 bg-slate-100 text-slate-800 hover:border-indigo-500 hover:bg-indigo-600 hover:text-white'
                  }`}
                >
                  {inWishlist ? '❤️ Remove from wishlist' : '🤍 Save to wishlist'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RetailerBlock({ product }) {
  const floor = Math.min(product.price, ...product.retailers.map((x) => x.price));
  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <h4 className="mb-1 text-sm font-semibold text-slate-700">Compare on Indian marketplaces</h4>
      <p className="mb-3 text-xs text-slate-500">
        Opens each site’s search for this product. Demo amounts in INR only.
      </p>
      <ul className="divide-y divide-slate-200">
        {product.retailers.map((r) => {
          const best = r.price === floor;
          return (
            <li
              key={r.name + r.price}
              className={`flex items-center justify-between gap-4 py-2 text-sm ${best ? 'font-semibold text-emerald-700' : ''}`}
            >
              <span className="min-w-0 shrink">
                {r.url ? (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-950"
                  >
                    {r.name}
                    <span className="font-normal opacity-75" aria-hidden>
                      {' '}
                      ↗
                    </span>
                  </a>
                ) : (
                  r.name
                )}
              </span>
              <strong className="shrink-0">{formatPrice(r.price)}</strong>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
