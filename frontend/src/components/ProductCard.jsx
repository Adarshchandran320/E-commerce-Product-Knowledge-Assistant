import CategoryGlyph from './CategoryGlyph';
import { handleSpaLinkClick } from '../utils/navigation';

export default function ProductCard({
  product,
  onSelectProduct,
  onAskAboutProduct,
}) {
  const detailPath = `/products/${encodeURIComponent(product.slug)}`;
  const navigateDetail = onSelectProduct ? () => onSelectProduct(product.slug) : null;

  return (
    <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm hover:border-outline transition-colors duration-state-change ease-state-change">
      <a
        href={detailPath}
        onClick={(event) => handleSpaLinkClick(event, detailPath, navigateDetail)}
        className="bg-surface-container-low rounded aspect-square flex items-center justify-center p-gutter-md text-on-surface-variant"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain"
          />
        ) : (
          <CategoryGlyph slug={product.category_slug} />
        )}
      </a>

      <div className="flex items-center justify-between gap-gutter-xs">
        <span className="font-label text-label-sm text-on-surface-variant">
          {product.brand} · {product.category}
        </span>
        <span
          className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
            product.in_stock
              ? 'bg-success-container text-on-success-container'
              : 'bg-warning-container text-on-warning-container'
          }`}
        >
          {product.in_stock ? 'In stock' : 'Out of stock'}
        </span>
      </div>

      <div className="flex flex-col gap-gutter-xs flex-1 justify-between">
        <h3 className="font-title text-title-md text-on-surface">
          <a
            href={detailPath}
            onClick={(event) => handleSpaLinkClick(event, detailPath, navigateDetail)}
            className="hover:text-primary transition-colors duration-state-change ease-state-change"
          >
            {product.name}
          </a>
        </h3>
        <div className="flex items-center justify-between gap-gutter-xs pt-gutter-xs">
          <span className="font-title text-title-md text-on-surface tabular-nums">
            ${product.price}
          </span>
          {onAskAboutProduct ? (
            <button
              type="button"
              onClick={() => onAskAboutProduct(product)}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors duration-state-change ease-state-change"
            >
              Ask AI
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
