import { useEffect, useRef, useState } from 'react';
import CategoryGlyph from '../components/CategoryGlyph';
import { handleSpaLinkClick } from '../utils/navigation';

const TABS = [
  { id: 'specs', label: 'Specs' },
  { id: 'documents', label: 'Documents' },
  { id: 'warranty', label: 'Warranty' },
];

const DOC_TYPE_META = {
  manual: {
    label: 'Manual',
    badgeClass: 'bg-primary-container text-on-primary-container',
  },
  spec: {
    label: 'Spec Sheet',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
  },
  warranty: {
    label: 'Warranty',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  faq: {
    label: 'FAQ',
    badgeClass: 'bg-warning-container text-on-warning-container',
  },
};

const WARRANTY_SECTIONS = [
  { key: 'duration', heading: 'Warranty duration' },
  { key: 'coverage', heading: 'What is covered' },
  { key: 'exclusions', heading: 'Exclusions' },
  { key: 'how_to_claim', heading: 'How to claim' },
];

function formatSpecLabel(key) {
  const words = key.replace(/_/g, ' ').trim();
  if (!words) return key;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export default function ProductDetailPage({ slug, onNavigate }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('specs');
  const tabRefs = useRef({});

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      setLoading(true);
      setError('');
      setActiveImageIndex(0);
      setActiveTab('specs');
      try {
        const response = await fetch(`/api/products/${encodeURIComponent(slug)}/`);
        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Product not found.'
              : `Unable to load product (${response.status}).`
          );
        }
        const data = await response.json();
        if (!cancelled) {
          setProduct(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load product.');
          setProduct(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  function handleTabKeyDown(event, currentIndex) {
    let nextIndex = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = TABS[nextIndex];
      setActiveTab(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl w-full mx-auto px-page-margin py-gutter-xl">
        <p role="status" className="font-body text-body-md text-on-surface-variant">
          Loading product details...
        </p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-md items-start">
        <p
          role="alert"
          className="font-body text-body-md text-on-warning-container bg-warning-container px-gutter-md py-gutter-sm rounded-md"
        >
          {error || 'Product not found.'}
        </p>
        <a
          href="/"
          onClick={(event) => handleSpaLinkClick(event, '/', onNavigate)}
          className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded font-label text-label-sm"
        >
          Back to catalog
        </a>
      </div>
    );
  }

  const images = Array.isArray(product.images) ? product.images : [];
  const activeImage = images[activeImageIndex] ?? product.image ?? null;
  const specEntries = Object.entries(product.specs ?? {});
  const documents = Array.isArray(product.documents) ? product.documents : [];
  const warranty = product.warranty ?? {};
  const warrantyEntries = WARRANTY_SECTIONS.filter(({ key }) => Boolean(warranty[key]));
  const assistantHref = `/assistant?product=${encodeURIComponent(product.slug)}`;

  return (
    <div className="max-w-7xl w-full mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant"
      >
        <a
          href="/"
          onClick={(event) => handleSpaLinkClick(event, '/', onNavigate)}
          className="hover:text-primary transition-colors duration-state-change ease-state-change"
        >
          Catalog
        </a>
        <span aria-hidden="true">/</span>
        <a
          href={`/?category=${encodeURIComponent(product.category_slug)}`}
          onClick={(event) =>
            handleSpaLinkClick(
              event,
              `/?category=${encodeURIComponent(product.category_slug)}`,
              onNavigate
            )
          }
          className="hover:text-primary transition-colors duration-state-change ease-state-change"
        >
          {product.category}
        </a>
        <span aria-hidden="true">/</span>
        <span className="text-on-surface">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-xl items-start">
        <section className="lg:col-span-2 flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start">
            <div className="flex flex-col gap-gutter-sm">
              <div className="bg-surface-container-low border border-outline-variant rounded-md aspect-square flex items-center justify-center p-gutter-xl overflow-hidden text-on-surface-variant">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <CategoryGlyph slug={product.category_slug} />
                )}
              </div>

              {images.length > 1 ? (
                <div className="grid grid-cols-3 gap-gutter-sm">
                  {images.map((imgSrc, index) => {
                    const isSelected = index === activeImageIndex;
                    return (
                      <button
                        key={imgSrc}
                        type="button"
                        aria-label={`View image ${index + 1}`}
                        aria-pressed={isSelected}
                        onClick={() => setActiveImageIndex(index)}
                        className={`bg-surface-container-low rounded-md p-gutter-sm aspect-square flex items-center justify-center overflow-hidden transition-colors duration-state-change ease-state-change ${
                          isSelected
                            ? 'border-2 border-primary'
                            : 'border border-outline-variant hover:border-outline'
                        }`}
                      >
                        <img
                          src={imgSrc}
                          alt={`${product.name} view ${index + 1}`}
                          className="w-full h-full object-contain"
                        />
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-primary uppercase">
                  {product.brand}
                </span>
                <h1 className="font-display text-display-lg text-on-surface">
                  {product.name}
                </h1>
                <div className="flex items-center gap-gutter-sm pt-gutter-xs flex-wrap">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    ${product.price}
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
                  <span className="px-gutter-sm py-gutter-xs bg-surface-container-low border border-outline-variant rounded-full font-label text-label-sm text-on-surface-variant">
                    {documents.length} verified documents
                  </span>
                </div>
              </div>

              <p className="font-body text-body-md text-on-surface-variant">
                {product.summary}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <div
              role="tablist"
              aria-label="Product knowledge sections"
              className="flex items-center gap-gutter-lg border-b border-outline-variant overflow-x-auto"
            >
              {TABS.map((tab, index) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`dtab-${tab.id}`}
                    aria-controls={`dpanel-${tab.id}`}
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={`pb-gutter-sm border-b-2 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change ${
                      isSelected
                        ? 'border-primary text-primary'
                        : 'border-transparent text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id="dpanel-specs"
              aria-labelledby="dtab-specs"
              hidden={activeTab !== 'specs'}
              tabIndex={activeTab === 'specs' ? 0 : undefined}
              className="bg-surface border border-outline-variant rounded-md overflow-hidden"
            >
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant"
                    >
                      Specification
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant"
                    >
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {specEntries.map(([key, value]) => (
                    <tr key={key}>
                      <td className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant">
                        {formatSpecLabel(key)}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface">
                        {String(value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              role="tabpanel"
              id="dpanel-documents"
              aria-labelledby="dtab-documents"
              hidden={activeTab !== 'documents'}
              tabIndex={activeTab === 'documents' && documents.length === 0 ? 0 : undefined}
              className="bg-surface border border-outline-variant rounded-md divide-y divide-outline-variant"
            >
              {documents.length === 0 ? (
                <p className="p-gutter-md font-body text-body-md text-on-surface-variant">
                  No documents indexed for this product yet.
                </p>
              ) : (
                documents.map((doc) => {
                  const meta = DOC_TYPE_META[doc.doc_type] ?? DOC_TYPE_META.manual;
                  return (
                    <div
                      key={doc.id}
                      className="p-gutter-md flex items-center justify-between gap-gutter-md"
                    >
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        <div className="flex flex-col">
                          <span className="font-title text-title-md text-on-surface">
                            {doc.title}
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface-variant">
                            Markdown · Rev {doc.revision}
                          </span>
                        </div>
                      </div>

                      <a
                        href={doc.raw_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-surface-container-low border border-outline-variant rounded font-label text-label-sm text-primary hover:border-primary transition-colors duration-state-change ease-state-change"
                      >
                        View
                      </a>
                    </div>
                  );
                })
              )}
            </div>

            <div
              role="tabpanel"
              id="dpanel-warranty"
              aria-labelledby="dtab-warranty"
              hidden={activeTab !== 'warranty'}
              tabIndex={activeTab === 'warranty' ? 0 : undefined}
              className="bg-surface border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md"
            >
              {warrantyEntries.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant">
                  No warranty details available for this product yet.
                </p>
              ) : (
                warrantyEntries.map(({ key, heading }, idx) => (
                  <div key={key} className="flex flex-col gap-gutter-xs">
                    {idx === 0 ? (
                      <h2 className="font-title text-title-md text-on-surface">
                        {heading}
                      </h2>
                    ) : (
                      <h3 className="font-label text-label-lg text-on-surface">
                        {heading}
                      </h3>
                    )}
                    <p className="font-body text-body-md text-on-surface-variant">
                      {warranty[key]}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <aside
          aria-label="Ask about this product"
          className="lg:col-span-1 lg:sticky lg:top-gutter-lg bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">
              Ask about this product
            </h2>
            <span className="font-label text-label-sm text-on-surface-variant">
              {product.brand}
            </span>
          </div>

          <p className="font-body text-body-sm text-on-surface-variant">
            Inline product chat activates once the grounded Q&amp;A assistant is wired. Open the full assistant workspace scoped to {product.name}.
          </p>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="flex items-center gap-gutter-xs bg-surface border border-outline-variant rounded-md p-gutter-xs opacity-70"
          >
            <label htmlFor="detail-ask-input" className="sr-only">
              Ask a question about {product.name}
            </label>
            <input
              id="detail-ask-input"
              type="text"
              disabled
              placeholder={`Ask about ${product.name}...`}
              className="flex-1 border-0 bg-transparent px-gutter-sm py-gutter-xs font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none"
            />
            <button
              type="submit"
              disabled
              className="px-gutter-sm py-gutter-xs bg-primary text-on-primary rounded font-label text-label-sm"
            >
              Ask
            </button>
          </form>

          <a
            href={assistantHref}
            onClick={(event) => handleSpaLinkClick(event, assistantHref, onNavigate)}
            className="inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-lg hover:opacity-95 transition-opacity duration-state-change ease-state-change"
          >
            Open in AI Assistant
          </a>
        </aside>
      </div>
    </div>
  );
}
