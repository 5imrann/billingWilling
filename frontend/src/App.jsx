import { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import SearchFilters from './components/SearchFilters.jsx';
import StatsCards from './components/StatsCards.jsx';
import ProductGrid from './components/ProductGrid.jsx';
import DetailModal from './components/DetailModal.jsx';
import CompareModal from './components/CompareModal.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import ToastHost from './components/ToastHost.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function loadLS(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [allProducts, setAllProducts] = useState([]);
  const [wishlist, setWishlist] = useState(() => loadLS('wishlist'));
  const [comparison, setComparison] = useState(() => loadLS('comparison'));
  const [viewMode, setViewMode] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [category, setCategory] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);

  const [detailId, setDetailId] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [compareOpen, setCompareOpen] = useState(false);
  
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState(null);
  
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, variant = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, variant }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim().toLowerCase()), 220);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('comparison', JSON.stringify(comparison));
  }, [comparison]);

  const getProductById = useCallback(
    (id) =>
      allProducts.find((p) => String(p.id) === String(id)) ||
      wishlist.find((p) => String(p.id) === String(id)) ||
      comparison.find((p) => String(p.id) === String(id)),
    [allProducts, wishlist, comparison]
  );

  useEffect(() => {
    if (!allProducts.length) return;
    setWishlist((w) => w.map((x) => allProducts.find((p) => p.id === x.id) || x).filter(Boolean));
    setComparison((c) => c.map((x) => allProducts.find((p) => p.id === x.id) || x).filter(Boolean));
  }, [allProducts]);

  const fetchProducts = useCallback(
    async (query) => {
      setLoading(true);
      setListError(null);
      try {
        const url = query
          ? `${API_URL}/products?q=${encodeURIComponent(query)}`
          : `${API_URL}/products`;
        const res = await fetch(url);
        const data = await res.json();
        setAllProducts(data || []);
      } catch (e) {
        console.error(e);
        setListError('Failed to load products. Is the backend running on port 5000?');
        showToast('Could not reach the server. Try again shortly.', 'error');
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchProducts('');
  }, [fetchProducts]);

  useEffect(() => {
    if (!detailId) {
      setDetailProduct(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    setDetailProduct(null);
    fetch(`${API_URL}/products/${encodeURIComponent(detailId)}`)
      .then((r) => {
        if (!r.ok) throw new Error('nf');
        return r.json();
      })
      .then((data) => {
        if (!cancelled) {
          setDetailProduct(data);
          setDetailLoading(false);
        }
      })
      .catch(() => {
        const fb = getProductById(detailId);
        if (!cancelled) {
          setDetailProduct(fb ? { ...fb, _fallback: true } : { _notFound: true });
          setDetailLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [detailId, getProductById]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDetailId(null);
        setCompareOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredProducts = useMemo(() => {
    const source = viewMode === 'wishlist' ? wishlist : allProducts;
    let list = [...source];
    const s = debouncedSearch;
    
    // Text search filter
    if (s) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(s) ||
          (p.description && p.description.toLowerCase().includes(s))
      );
    }
    
    // Category filter
    if (category && category.trim() !== '') {
      list = list.filter((p) => {
        const productCategory = (p.category || '').toLowerCase().trim();
        return productCategory === category.toLowerCase().trim();
      });
    }
    
    // Price filter - use lowest platform price if available
    const maxN = parseFloat(priceMax);
    const minN = parseFloat(priceMin);
    const maxP = Number.isFinite(maxN) ? maxN : Infinity;
    const minP = Number.isFinite(minN) ? minN : 0;
    
    list = list.filter((p) => {
      // Get the price to use for filtering
      let productPrice = p.price;
      if (p.platforms && p.platforms.length > 0) {
        productPrice = p.platforms[0].price; // Use lowest platform price
      }
      return productPrice >= minP && productPrice <= maxP;
    });

    // Sorting
    const sorted = [...list];
    switch (sortBy) {
      case 'price-low':
        sorted.sort((a, b) => {
          const priceA = a.platforms ? a.platforms[0]?.price || a.price : a.price;
          const priceB = b.platforms ? b.platforms[0]?.price || b.price : b.price;
          return priceA - priceB;
        });
        break;
      case 'price-high':
        sorted.sort((a, b) => {
          const priceA = a.platforms ? a.platforms[0]?.price || a.price : a.price;
          const priceB = b.platforms ? b.platforms[0]?.price || b.price : b.price;
          return priceB - priceA;
        });
        break;
      case 'newest':
        sorted.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
        break;
      case 'popular':
        sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        break;
    }
    return sorted;
  }, [viewMode, wishlist, allProducts, debouncedSearch, category, priceMin, priceMax, sortBy]);

  const stats = useMemo(() => {
    const list = filteredProducts;
    if (!list.length) {
      return { total: 0, avg: 0, lowest: 0, highest: 0 };
    }
    // Use lowest platform price if available, otherwise use base price
    const prices = list.map((p) => 
      p.platforms && p.platforms.length > 0 ? p.platforms[0].price : p.price
    );
    const total = list.length;
    const avg = prices.reduce((a, b) => a + b, 0) / total;
    return {
      total,
      avg: Math.round(avg),
      lowest: Math.min(...prices),
      highest: Math.max(...prices),
    };
  }, [filteredProducts]);

  const subtitle =
    viewMode === 'wishlist'
      ? 'Items you are tracking (India prices, INR)'
      : 'Compare prices across Indian stores — all amounts in INR';

  const toggleWishlist = (productId) => {
    const product = getProductById(productId);
    if (!product) return;
    setWishlist((w) => {
      const i = w.findIndex((p) => p.id === product.id);
      if (i > -1) return w.filter((_, idx) => idx !== i);
      return [...w, product];
    });
  };

  const toggleCompare = (productId) => {
    const product = getProductById(productId);
    if (!product) return;
    setComparison((c) => {
      const i = c.findIndex((p) => p.id === product.id);
      if (i > -1) return c.filter((_, idx) => idx !== i);
      if (c.length >= 4) {
        showToast('You can compare up to four products at a time.', 'warning');
        return c;
      }
      return [...c, product];
    });
  };

  const handleToggleComparePanel = () => {
    if (compareOpen) {
      setCompareOpen(false);
      return;
    }
    if (comparison.length === 0) {
      showToast('Add at least one product using Compare on a card.', 'info');
      return;
    }
    setCompareOpen(true);
  };

  useEffect(() => {
    if (compareOpen && comparison.length === 0) setCompareOpen(false);
  }, [compareOpen, comparison.length]);

  const emptyMessage =
    viewMode === 'wishlist'
      ? 'Your wishlist is empty. Save items from the catalog to track them here.'
      : '📭 No products match these filters.';

  const detailForModal = useMemo(() => {
    if (!detailProduct || detailProduct._notFound) return null;
    const { _fallback, _notFound, ...rest } = detailProduct;
    return rest;
  }, [detailProduct]);

  const detailBanner =
    detailProduct?._fallback && !detailLoading
      ? 'Could not load live details. Showing cached data.'
      : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-950 bg-[radial-gradient(1200px_600px_at_10%_-10%,rgba(255,255,255,0.14),transparent)] font-sans text-slate-900">
      <a
        href="#main"
        className="absolute left-[-9999px] top-auto z-[2001] h-px w-px overflow-hidden whitespace-nowrap rounded-lg focus:left-4 focus:top-4 focus:h-auto focus:w-auto focus:overflow-visible focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg focus:outline-none"
      >
        Skip to content
      </a>

      <Navbar
        viewMode={viewMode}
        onSetView={setViewMode}
        wishlistCount={wishlist.length}
        compareCount={comparison.length}
        onToggleCompare={handleToggleComparePanel}
      />

      <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <header className="mb-8 text-center text-white">
          <h1 className="mb-2 text-3xl font-bold tracking-tight sm:text-4xl">Track and compare prices in India</h1>
          <p className="mx-auto max-w-xl text-lg text-white/90">{subtitle}</p>
        </header>

        <SearchFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => fetchProducts(searchQuery.trim())}
          sortBy={sortBy}
          onSortChange={setSortBy}
          category={category}
          onCategoryChange={setCategory}
          priceMin={priceMin}
          priceMax={priceMax}
          onPriceMinChange={setPriceMin}
          onPriceMaxChange={setPriceMax}
          onApplyFilters={() => {}}
        />

        <StatsCards
          total={stats.total}
          avg={stats.avg}
          lowest={stats.lowest}
          highest={stats.highest}
        />

        <section className="rounded-2xl bg-white p-6 shadow-xl sm:p-8" aria-labelledby="products-heading">
          <h2 id="products-heading" className="mb-6 text-xl font-bold text-slate-900">
            Catalog
          </h2>

          {loading && (
            <div className="py-12 text-center text-slate-600" role="status" aria-live="polite">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
              <p>Loading products…</p>
            </div>
          )}

          {!loading && listError && (
            <p className="py-8 text-center text-amber-800" role="alert">
              {listError}
            </p>
          )}

          {!loading && !listError && filteredProducts.length === 0 && (
            <p className="py-12 text-center text-lg text-slate-500" role="status">
              {emptyMessage}
            </p>
          )}

          {!loading && !listError && filteredProducts.length > 0 && (
            <ProductGrid
              products={filteredProducts}
              wishlist={wishlist}
              comparison={comparison}
              onCardClick={(id) => setDetailId(id)}
              onWishlist={toggleWishlist}
              onCompare={toggleCompare}
              onBuyNow={(product) => {
                setCheckoutProduct(product);
                setCheckoutOpen(true);
              }}
            />
          )}
        </section>
      </main>

      <DetailModal
        open={!!detailId}
        loading={detailLoading}
        product={detailForModal}
        inWishlist={detailId != null && wishlist.some((p) => String(p.id) === String(detailId))}
        onClose={() => setDetailId(null)}
        onTrack={() => {
          const t = detailProduct?.title || 'This product';
          showToast(`You are now tracking "${t}". We will nudge you on big drops (demo).`, 'success');
        }}
        onWishlistToggle={() => {
          if (detailId != null) toggleWishlist(detailId);
        }}
        bannerText={detailBanner}
        notFound={!!detailProduct?._notFound && !detailLoading}
      />

      <CompareModal
        open={compareOpen}
        comparison={comparison}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          setComparison((c) => c.filter((p) => p.id !== id));
        }}
      />

      <CheckoutModal
        product={checkoutProduct}
        isOpen={checkoutOpen}
        onClose={() => {
          setCheckoutOpen(false);
          setCheckoutProduct(null);
        }}
        onPaymentSuccess={(transaction) => {
          showToast(`✅ Order confirmed! Order ID: ${transaction.id}`, 'success');
        }}
      />

      <ToastHost toasts={toasts} />
    </div>
  );
}
