export const MIN_PRICE_FLOOR = 0;
export const MAX_PRICE_LIMIT = 1500;

export default function CatalogSidebar({
  categories,
  brands,
  selectedCategories,
  selectedBrands,
  inStockOnly,
  minPrice,
  maxPrice,
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  onToggleCategory,
  onToggleBrand,
  onInStockChange,
  onMinPriceChange,
  onMaxPriceChange,
  onResetFilters,
}) {
  return (
    <aside
      aria-label="Catalog filters"
      className="lg:col-span-1 bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-lg"
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-title text-title-md text-on-surface">Filters</h2>
        <button
          type="button"
          onClick={onResetFilters}
          className="font-label text-label-sm text-primary hover:underline"
        >
          Reset
        </button>
      </div>

      <div role="search">
        <form onSubmit={onSearchSubmit} className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="catalog-search"
            className="font-label text-label-lg text-on-surface"
          >
            Search catalog
          </label>
          <div className="flex items-center gap-gutter-xs">
            <input
              id="catalog-search"
              name="q"
              type="search"
              value={searchInput}
              onChange={(event) => onSearchInputChange(event.target.value)}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Search models..."
              className="w-full px-gutter-sm py-gutter-xs bg-surface-container-low border border-outline-variant rounded font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:bg-surface focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="px-gutter-sm py-gutter-xs bg-secondary text-on-secondary rounded font-label text-label-sm hover:opacity-95 transition-opacity duration-state-change ease-state-change"
            >
              Go
            </button>
          </div>
        </form>
      </div>

      <fieldset className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
        <legend className="font-label text-label-lg text-on-surface mb-gutter-xs">
          Category
        </legend>
        {categories.map((category) => {
          const id = `filter-cat-${category.slug}`;
          return (
            <div key={category.slug} className="flex items-center gap-gutter-sm">
              <input
                id={id}
                type="checkbox"
                checked={selectedCategories.includes(category.slug)}
                onChange={() => onToggleCategory(category.slug)}
                className="rounded border-outline text-primary focus:ring-primary"
              />
              <label
                htmlFor={id}
                className="font-body text-body-sm text-on-surface cursor-pointer"
              >
                {category.name}
              </label>
            </div>
          );
        })}
      </fieldset>

      <fieldset className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
        <legend className="font-label text-label-lg text-on-surface mb-gutter-xs">
          Brand
        </legend>
        {brands.map((brand) => {
          const id = `filter-brand-${brand.toLowerCase()}`;
          return (
            <div key={brand} className="flex items-center gap-gutter-sm">
              <input
                id={id}
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => onToggleBrand(brand)}
                className="rounded border-outline text-primary focus:ring-primary"
              />
              <label
                htmlFor={id}
                className="font-body text-body-sm text-on-surface cursor-pointer"
              >
                {brand}
              </label>
            </div>
          );
        })}
      </fieldset>

      <fieldset className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
        <legend className="font-label text-label-lg text-on-surface mb-gutter-xs">
          Availability
        </legend>
        <div className="flex items-center gap-gutter-sm">
          <input
            id="filter-in-stock"
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => onInStockChange(event.target.checked)}
            className="rounded border-outline text-primary focus:ring-primary"
          />
          <label
            htmlFor="filter-in-stock"
            className="font-body text-body-sm text-on-surface cursor-pointer"
          >
            In stock only
          </label>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
        <legend className="font-label text-label-lg text-on-surface mb-gutter-xs">
          Price range
        </legend>
        <div className="grid grid-cols-2 gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="filter-min-price"
              className="font-label text-label-sm text-on-surface-variant"
            >
              Min ($)
            </label>
            <input
              id="filter-min-price"
              type="text"
              inputMode="numeric"
              value={minPrice === MIN_PRICE_FLOOR ? '' : String(minPrice)}
              onChange={(event) => {
                const digits = event.target.value.replace(/[^\d]/g, '');
                onMinPriceChange(digits === '' ? MIN_PRICE_FLOOR : Number(digits));
              }}
              placeholder="0"
              className="w-full px-gutter-sm py-gutter-xs bg-surface-container-low border border-outline-variant rounded font-mono text-mono-sm text-on-surface focus:bg-surface focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="filter-max-price-input"
              className="font-label text-label-sm text-on-surface-variant"
            >
              Max ($)
            </label>
            <input
              id="filter-max-price-input"
              type="text"
              inputMode="numeric"
              value={String(maxPrice)}
              onChange={(event) => {
                const digits = event.target.value.replace(/[^\d]/g, '');
                onMaxPriceChange(
                  digits === '' ? MAX_PRICE_LIMIT : Math.min(MAX_PRICE_LIMIT, Number(digits))
                );
              }}
              className="w-full px-gutter-sm py-gutter-xs bg-surface-container-low border border-outline-variant rounded font-mono text-mono-sm text-on-surface focus:bg-surface focus:border-primary focus:outline-none"
            />
          </div>
        </div>
        <input
          id="filter-max-price"
          aria-label="Maximum price slider"
          type="range"
          min="50"
          max={MAX_PRICE_LIMIT}
          step="50"
          value={maxPrice}
          onChange={(event) => onMaxPriceChange(Number(event.target.value))}
          className="w-full accent-primary cursor-pointer"
        />
        <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
          <span>${MIN_PRICE_FLOOR}</span>
          <span>${MAX_PRICE_LIMIT}</span>
        </div>
      </fieldset>
    </aside>
  );
}
