import { useEffect, useState } from 'react';

const inputClass =
  'rounded-lg border-2 border-slate-200 px-3 py-2.5 text-sm transition-colors focus:border-indigo-500 focus:outline-none sm:text-base';
const selectClass = inputClass + ' bg-white';

export default function SearchFilters({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  sortBy,
  onSortChange,
  category,
  onCategoryChange,
  priceMin,
  priceMax,
  onPriceMinChange,
  onPriceMaxChange,
  onApplyFilters,
}) {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Fetch all categories from backend
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const response = await fetch(`${API_URL}/categories`);
        const data = await response.json();
        
        // Handle both string and object formats
        let categoryList = [];
        if (Array.isArray(data)) {
          categoryList = data.map(cat => {
            // If it's an object with 'slug' or 'name', use that; otherwise convert to string
            if (typeof cat === 'string') {
              return cat;
            } else if (cat.slug) {
              return cat.slug;
            } else if (cat.name) {
              return cat.name;
            } else {
              return String(cat);
            }
          });
        }
        setCategories(categoryList);
      } catch (error) {
        console.error('Failed to load categories:', error);
        // Fallback categories
        setCategories(['electronics', 'clothing', 'books', 'home', 'smartphones', 'laptops', 'furniture', 'beauty']);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);
  return (
    <section
      className="mb-8 rounded-2xl bg-white p-6 shadow-lg sm:p-8"
      aria-label="Search and filters"
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <label htmlFor="search" className="visually-hidden">
          Search products
        </label>
        <input
          id="search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search products…"
          autoComplete="off"
          className={`min-w-0 flex-1 ${inputClass}`}
        />
        <button
          type="button"
          onClick={onSearchSubmit}
          className="rounded-lg bg-gradient-to-br from-indigo-500 to-purple-700 px-8 py-2.5 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg sm:shrink-0"
        >
          Search
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <label htmlFor="sortBy" className="visually-hidden">
          Sort
        </label>
        <select id="sortBy" value={sortBy} onChange={(e) => onSortChange(e.target.value)} className={selectClass}>
          <option value="relevance">Sort by relevance</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="popular">Highest rated</option>
          <option value="newest">Newest first</option>
        </select>

        <label htmlFor="category" className="visually-hidden">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className={selectClass}
          disabled={loadingCategories}
        >
          <option value="">All categories</option>
          {categories.map((cat) => {
            const catStr = String(cat);
            return (
              <option key={catStr} value={catStr}>
                {catStr.charAt(0).toUpperCase() + catStr.slice(1)}
              </option>
            );
          })}
        </select>

        <label htmlFor="priceMin" className="visually-hidden">
          Minimum price
        </label>
        <input
          id="priceMin"
          type="number"
          min={0}
          step={1}
          value={priceMin}
          onChange={(e) => onPriceMinChange(e.target.value)}
          placeholder="Min ₹"
          aria-label="Minimum price in rupees"
          className={`w-full sm:w-36 ${inputClass}`}
        />

        <label htmlFor="priceMax" className="visually-hidden">
          Maximum price
        </label>
        <input
          id="priceMax"
          type="number"
          min={0}
          step={1}
          value={priceMax}
          onChange={(e) => onPriceMaxChange(e.target.value)}
          placeholder="Max ₹"
          aria-label="Maximum price in rupees"
          className={`w-full sm:w-36 ${inputClass}`}
        />

        <button
          type="button"
          onClick={onApplyFilters}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-purple-700 sm:ml-auto"
        >
          Apply filters
        </button>
      </div>
    </section>
  );
}
