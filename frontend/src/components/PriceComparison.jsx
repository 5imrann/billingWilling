import React, { useState } from 'react';

export default function PriceComparison({ platforms, priceComparison }) {
  const [showComparison, setShowComparison] = useState(false);

  if (!platforms || platforms.length === 0) {
    return null;
  }

  const bestDeal = platforms[0];
  const priceDifference = priceComparison?.priceDifference || 0;

  return (
    <div className="mt-4 border-t pt-4">
      {/* Summary Row */}
      <button
        onClick={() => setShowComparison(!showComparison)}
        className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg hover:from-blue-100 hover:to-indigo-100 transition-all"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-800">Compare Prices</span>
          <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full font-bold">
            {platforms.length} sellers
          </span>
          {priceDifference > 0 && (
            <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded-full">
              ↓ ₹{priceDifference.toLocaleString('en-IN')} difference
            </span>
          )}
        </div>
        <svg
          className={`w-5 h-5 transition-transform ${showComparison ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </button>

      {/* Expanded Comparison Table */}
      {showComparison && (
        <div className="mt-3 space-y-2">
          {platforms.map((platform, index) => (
            <a
              key={index}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-3 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  {/* Platform Icon */}
                  <span className="text-2xl">{platform.icon}</span>

                  {/* Platform Info */}
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                      {platform.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      {platform.rating && (
                        <>
                          <span className="text-yellow-500">★ {platform.rating.toFixed(1)}</span>
                          <span>({platform.reviews?.toLocaleString('en-IN') || 0} reviews)</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Price Badge - Highlight Best Deal */}
                  {index === 0 && (
                    <div className="absolute -right-3 -top-3">
                      <span className="inline-block bg-gradient-to-r from-green-400 to-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                        BEST DEAL ✓
                      </span>
                    </div>
                  )}
                </div>

                {/* Price Section */}
                <div className="text-right ml-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-green-600">₹{platform.price.toLocaleString('en-IN')}</span>
                    {platform.originalPrice && (
                      <span className="text-sm text-gray-500 line-through">₹{platform.originalPrice.toLocaleString('en-IN')}</span>
                    )}
                  </div>

                  {/* Discount Badge */}
                  {platform.discount > 0 && (
                    <div className="text-xs font-bold text-red-600 bg-red-100 inline-block px-2 py-1 rounded mt-1">
                      {platform.discount}% OFF
                    </div>
                  )}

                  {/* Stock Status */}
                  <p className="text-xs text-green-600 font-semibold mt-1">In Stock</p>
                </div>
              </div>
            </a>
          ))}

          {/* Price Comparison Stats */}
          {priceComparison && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-xs text-gray-600">Lowest Price</p>
                  <p className="text-lg font-bold text-green-600">₹{priceComparison.lowestPrice?.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Average Price</p>
                  <p className="text-lg font-bold text-blue-600">₹{priceComparison.averagePrice?.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Highest Price</p>
                  <p className="text-lg font-bold text-orange-600">₹{priceComparison.highestPrice?.toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
