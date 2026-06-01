import { formatPrice } from '../utils/formatPrice';
import PriceComparison from './PriceComparison';

const PLACEHOLDER = 'https://via.placeholder.com/250x200?text=No+Image';

export default function ProductCard({
  product,
  inWishlist,
  inCompare,
  onCardClick,
  onWishlist,
  onCompare,
  onBuyNow,
}) {
  const dealPct =
    product.previousPrice && product.previousPrice > product.price
      ? Math.round((1 - product.price / product.previousPrice) * 100)
      : null;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onCardClick(product.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onCardClick(product.id);
        }
      }}
      className="cursor-pointer overflow-hidden rounded-xl border-2 border-transparent bg-slate-50 shadow-md transition hover:-translate-y-2 hover:border-indigo-500 hover:shadow-xl"
    >
      <div className="bg-gradient-to-b from-slate-50 to-indigo-50">
        <img
          src={product.image || PLACEHOLDER}
          alt={product.title}
          loading="lazy"
          className="h-48 w-full object-cover"
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER;
          }}
        />
      </div>
      <div className="p-5">
        {product.category && (
          <span className="mb-3 inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            {product.category}
          </span>
        )}
        <h3 className="mb-2 line-clamp-2 min-h-[2.5rem] text-base font-semibold text-slate-900">
          {product.title}
        </h3>
        <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-xl font-bold text-indigo-700">{formatPrice(product.price)}</span>
          {product.previousPrice && product.previousPrice > product.price && (
            <span className="text-sm text-slate-400 line-through">{formatPrice(product.previousPrice)}</span>
          )}
          {dealPct != null && (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
              ↓ {dealPct}%
            </span>
          )}
        </div>
        {product.rating != null && (
          <p className="mb-4 text-sm text-amber-600">⭐ {product.rating.toFixed(1)}/5</p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onWishlist(product.id);
            }}
            className={`flex-1 rounded-lg border-2 py-2.5 text-sm font-semibold transition ${
              inWishlist
                ? 'border-rose-400 bg-rose-500 text-white'
                : 'border-slate-200 bg-slate-100 text-slate-800 hover:border-indigo-500 hover:bg-indigo-600 hover:text-white'
            }`}
          >
            {inWishlist ? '❤️ Saved' : '🤍 Save'}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCompare(product.id);
            }}
            className={`flex-1 rounded-lg border-2 py-2.5 text-sm font-semibold transition ${
              inCompare
                ? 'border-teal-400 bg-teal-500 text-white'
                : 'border-slate-200 bg-slate-100 text-slate-800 hover:border-indigo-500 hover:bg-indigo-600 hover:text-white'
            }`}
          >
            {inCompare ? '✓ Compare' : '⚖️ Compare'}
          </button>
        </div>

        {/* Buy Now Button */}
        {onBuyNow && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onBuyNow(product);
            }}
            className="mt-3 w-full rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:from-green-600 hover:to-emerald-700"
          >
            🛒 Buy Now
          </button>
        )}
        
        {/* Multi-Platform Price Comparison */}
        {product.platforms && product.platforms.length > 0 && (
          <PriceComparison platforms={product.platforms} priceComparison={product.priceComparison} />
        )}
      </div>
    </article>
  );
}
