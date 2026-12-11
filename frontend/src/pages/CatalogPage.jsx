import { useEffect, useState } from 'react';
import CatalogSidebar, {
  MAX_PRICE_LIMIT,
  MIN_PRICE_FLOOR,
} from '../components/CatalogSidebar';
import CategoryGlyph from '../components/CategoryGlyph';
import ProductCard from '../components/ProductCard';

const TILE_CLASSES = {
  'tile-headphones': 'bg-tile-headphones text-on-tile-dark',
  'tile-watches': 'bg-tile-watches text-on-tile-light',
  'tile-laptops': 'bg-tile-laptops text-on-tile-dark',
  'tile-speakers': 'bg-tile-speakers text-on-tile-dark',
  'tile-gaming': 'bg-tile-gaming text-on-tile-light',
  'tile-rings': 'bg-tile-rings text-on-tile-dark',
};

function toggleSelection(setter, value, onResetPage) {
  onResetPage();
  setter((prev) =>
    prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
  );
}

export default function CatalogPage({
  externalSearch = '',
  initialCategory = '',
  onClearExternalSearch,
  onSelectProduct,
  onAskIntent,
  assistantNotice = '',
}) {
  const [categories, setCategories] = useState([]);
  const [productsData, setProductsData] = useState({
    count: 0,
    page: 1,
    page_size: 6,
    total_pages: 1,
    brands: [],
    results: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategories, setSelectedCategories] = useState(
    initialCategory ? [initialCategory] : []
  );
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState(MIN_PRICE_FLOOR);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_LIMIT);
  const [searchInput, setSearchInput] = useState(externalSearch);
  const [appliedQuery, setAppliedQuery] = useState(externalSearch);
  const [page, setPage] = useState(1);
  const [askQuestion, setAskQuestion] = useState('');

  useEffect(() => {
    setSearchInput(externalSearch);
    setAppliedQuery(externalSearch);
    setPage(1);
  }, [externalSearch]);

  useEffect(() => {
    setSelectedCategories(initialCategory ? [initialCategory] : []);
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    let cancelled = false;
    async function loadCategories() {
      try {
        const response = await fetch('/api/categories/');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!cancelled) setCategories(data);
      } catch {
        if (!cancelled) setError('Unable to load catalog categories.');
      }
    }
    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        if (appliedQuery.trim()) params.set('q', appliedQuery.trim());
        if (selectedCategories.length > 0) {
          params.set('category', selectedCategories.join(','));
        }
        if (selectedBrands.length > 0) {
          params.set('brand', selectedBrands.join(','));
        }
        if (inStockOnly) params.set('in_stock', 'true');
        if (minPrice > MIN_PRICE_FLOOR) params.set('min_price', String(minPrice));
        if (maxPrice < MAX_PRICE_LIMIT) params.set('max_price', String(maxPrice));

        const response = await fetch(`/api/products/?${params.toString()}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!cancelled) setProductsData(data);
      } catch {
        if (!cancelled) setError('Unable to load verified products right now.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [appliedQuery, selectedCategories, selectedBrands, inStockOnly, minPrice, maxPrice, page]);

  function resetFilters() {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setInStockOnly(false);
    setMinPrice(MIN_PRICE_FLOOR);
    setMaxPrice(MAX_PRICE_LIMIT);
    setSearchInput('');
    setAppliedQuery('');
    setPage(1);
    if (onClearExternalSearch) onClearExternalSearch();
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setAppliedQuery(searchInput);
  }

  function handleAskSubmit(event) {
    event.preventDefault();
    if (onAskIntent) {
      onAskIntent({ query: askQuestion.trim() });
    }
  }

  const pageNumbers = Array.from(
    { length: productsData.total_pages },
    (_, index) => index + 1
  );

  return (
    <div className="max-w-7xl w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-section">
      <section
        aria-labelledby="ask-hero-heading"
        className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-md flex-wrap">
          <h1
            id="ask-hero-heading"
            className="font-headline text-headline-md text-on-surface"
          >
            Ask anything about our products
          </h1>
          {assistantNotice ? (
            <span
              role="status"
              className="px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"
            >
              {assistantNotice}
            </span>
          ) : null}
        </div>

        <form
          aria-labelledby="ask-hero-heading"
          onSubmit={handleAskSubmit}
          className="flex items-center gap-gutter-sm bg-surface border border-outline-variant rounded-md p-gutter-xs focus-within:border-primary focus-within:ring-1 focus-within:ring-primary"
        >
          <label htmlFor="hero-ask-input" className="sr-only">
            Ask anything about our products
          </label>
          <input
            id="hero-ask-input"
            name="question"
            type="text"
            value={askQuestion}
            onChange={(event) => setAskQuestion(event.target.value)}
            placeholder="Ask about battery life, compatibility, dimensions, or warranty coverage..."
            className="flex-1 border-0 bg-transparent px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-lg hover:opacity-95 transition-opacity duration-state-change ease-state-change"
          >
            Ask AI
          </button>
        </form>
      </section>

      <section
        aria-label="Product categories"
        className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
      >
        {categories.map((category) => {
          const isSelected = selectedCategories.includes(category.slug);
          const tileTone =
            TILE_CLASSES[category.tile_token] ?? TILE_CLASSES['tile-headphones'];
          return (
            <button
              key={category.slug}
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                toggleSelection(setSelectedCategories, category.slug, () => setPage(1))
              }
              className={`text-left h-full rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md transition-opacity duration-state-change ease-state-change hover:opacity-95 ${tileTone} ${
                isSelected ? 'ring-2 ring-primary ring-offset-2' : ''
              }`}
            >
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm opacity-90">
                  {category.product_count} verified
                </span>
                <h2 className="font-title text-title-md">{category.name}</h2>
              </div>
              <div className="flex justify-end">
                <CategoryGlyph slug={category.slug} />
              </div>
            </button>
          );
        })}
      </section>

      <section
        id="catalog-grid"
        className="grid grid-cols-1 lg:grid-cols-4 gap-gutter-xl items-start"
      >
        <CatalogSidebar
          categories={categories}
          brands={productsData.brands}
          selectedCategories={selectedCategories}
          selectedBrands={selectedBrands}
          inStockOnly={inStockOnly}
          minPrice={minPrice}
          maxPrice={maxPrice}
          searchInput={searchInput}
          onSearchInputChange={setSearchInput}
          onSearchSubmit={handleSearchSubmit}
          onToggleCategory={(slug) =>
            toggleSelection(setSelectedCategories, slug, () => setPage(1))
          }
          onToggleBrand={(brand) =>
            toggleSelection(setSelectedBrands, brand, () => setPage(1))
          }
          onInStockChange={(checked) => {
            setPage(1);
            setInStockOnly(checked);
          }}
          onMinPriceChange={(value) => {
            setPage(1);
            setMinPrice(value);
          }}
          onMaxPriceChange={(value) => {
            setPage(1);
            setMaxPrice(value);
          }}
          onResetFilters={resetFilters}
        />

        <div className="lg:col-span-3 flex flex-col gap-gutter-xl">
          <div className="flex items-center justify-between gap-gutter-md flex-wrap">
            <p
              role="status"
              aria-live="polite"
              className="font-body text-body-md text-on-surface-variant tabular-nums"
            >
              {loading
                ? 'Loading verified products...'
                : `Showing ${productsData.results.length} of ${productsData.count} verified products`}
            </p>
            {error ? (
              <p
                role="alert"
                className="font-body text-body-sm text-on-warning-container bg-warning-container px-gutter-sm py-gutter-xs rounded"
              >
                {error}
              </p>
            ) : null}
          </div>

          {!loading && productsData.results.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm items-start">
              <h3 className="font-title text-title-md text-on-surface">
                No matching products
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Try clearing a category, brand, or price filter to view more verified devices.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded font-label text-label-sm"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
              {productsData.results.map((product) => (
                <ProductCard
                  key={product.slug}
                  product={product}
                  onSelectProduct={onSelectProduct}
                  onAskAboutProduct={(selected) => {
                    if (onAskIntent) {
                      onAskIntent({
                        productSlug: selected.slug,
                        productName: selected.name,
                      });
                    }
                  }}
                />
              ))}
            </div>
          )}

          <nav
            aria-label="Catalog pagination"
            className="flex items-center justify-center gap-gutter-xs pt-gutter-md"
          >
            <button
              type="button"
              disabled={productsData.page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-label text-label-sm text-on-surface-variant hover:border-primary hover:text-primary disabled:opacity-50"
            >
              Previous
            </button>

            {pageNumbers.map((pageNumber) => {
              const isCurrent = pageNumber === productsData.page;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => setPage(pageNumber)}
                  className={`px-gutter-md py-gutter-sm inline-flex items-center justify-center rounded-md font-label text-label-sm tabular-nums ${
                    isCurrent
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface border border-outline-variant text-on-surface hover:border-primary'
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              type="button"
              disabled={productsData.page >= productsData.total_pages}
              onClick={() =>
                setPage((current) => Math.min(productsData.total_pages, current + 1))
              }
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-label text-label-sm text-on-surface hover:border-primary hover:text-primary disabled:opacity-50"
            >
              Next
            </button>
          </nav>
        </div>
      </section>
    </div>
  );
}
