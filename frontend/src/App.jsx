import { useEffect, useState } from 'react';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import { handleSpaLinkClick } from './utils/navigation';

const HEALTH_DISPLAY = {
  connected: {
    label: 'Connected',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  offline: {
    label: 'Offline',
    badgeClass: 'bg-warning-container text-on-warning-container',
  },
  checking: {
    label: 'Checking',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
  },
};

function parseRoute(pathname, search) {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const productMatch = cleanPath.match(/^\/products\/([^/]+)$/);
  if (productMatch) {
    return { view: 'detail', slug: decodeURIComponent(productMatch[1]) };
  }
  if (cleanPath === '/assistant') {
    const params = new URLSearchParams(search);
    return { view: 'assistant', productSlug: params.get('product') || '' };
  }
  const params = new URLSearchParams(search);
  return { view: 'catalog', category: params.get('category') || '' };
}

export default function App() {
  const [health, setHealth] = useState({ state: 'checking', database: null });
  const [route, setRoute] = useState(() =>
    parseRoute(window.location.pathname, window.location.search)
  );
  const [headerSearch, setHeaderSearch] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [assistantNotice, setAssistantNotice] = useState('');

  useEffect(() => {
    function handlePopState() {
      setRoute(parseRoute(window.location.pathname, window.location.search));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function checkHealth() {
      try {
        const response = await fetch('/api/health/');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        if (!cancelled) {
          setHealth({
            state: data.status === 'ok' ? 'connected' : 'offline',
            database: data.database ?? null,
          });
        }
      } catch {
        if (!cancelled) {
          setHealth({ state: 'offline', database: null });
        }
      }
    }

    checkHealth();
    return () => {
      cancelled = true;
    };
  }, []);

  function navigate(path) {
    const url = new URL(path, window.location.origin);
    window.history.pushState({}, '', `${url.pathname}${url.search}`);
    setRoute(parseRoute(url.pathname, url.search));
  }

  const { label: badgeLabel, badgeClass } =
    HEALTH_DISPLAY[health.state] ?? HEALTH_DISPLAY.checking;

  function handleHeaderSearchSubmit(event) {
    event.preventDefault();
    setSubmittedSearch(headerSearch);
    if (route.view !== 'catalog') {
      navigate('/');
    }
  }

  function handleClearExternalSearch() {
    setHeaderSearch('');
    setSubmittedSearch('');
  }

  function handleAskIntent({ query, productName }) {
    if (productName) {
      setAssistantNotice(`Assistant scope prepared for ${productName}.`);
      return;
    }
    if (query) {
      setAssistantNotice(`Assistant query prepared: "${query}".`);
      return;
    }
    setAssistantNotice('AI Assistant workspace is not connected yet.');
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body flex flex-col">
      <header className="border-b border-outline-variant bg-surface">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-lg flex-wrap">
          <div className="flex items-center gap-gutter-xl">
            <a
              href="/"
              onClick={(event) => handleSpaLinkClick(event, '/', navigate)}
              className="flex items-center gap-gutter-sm text-on-surface"
            >
              <span className="inline-flex items-center justify-center px-gutter-sm py-gutter-xs rounded-md bg-primary text-on-primary font-label text-label-sm">
                SS
              </span>
              <span className="font-title text-title-md text-on-surface">
                ShopSense
              </span>
            </a>

            <nav aria-label="Primary" className="flex items-center gap-gutter-lg">
              <a
                href="/"
                onClick={(event) => handleSpaLinkClick(event, '/', navigate)}
                className={`font-label text-label-lg ${
                  route.view === 'catalog'
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Catalog
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-gutter-md flex-1 justify-end max-w-md">
            <div role="search" className="flex-1">
              <form onSubmit={handleHeaderSearchSubmit} className="w-full">
                <label htmlFor="header-catalog-search" className="sr-only">
                  Quick search products
                </label>
                <input
                  id="header-catalog-search"
                  name="q"
                  type="search"
                  value={headerSearch}
                  onChange={(event) => setHeaderSearch(event.target.value)}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Search products or models..."
                  className="w-full px-gutter-md py-gutter-xs bg-surface-container-low border border-outline-variant rounded-md font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:bg-surface focus:border-primary focus:outline-none"
                />
              </form>
            </div>

            <span
              role="status"
              className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ease-state-change ${badgeClass}`}
            >
              {badgeLabel}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {route.view === 'detail' ? (
          <ProductDetailPage slug={route.slug} onNavigate={navigate} />
        ) : route.view === 'assistant' ? (
          <div className="max-w-7xl w-full mx-auto px-page-margin py-section flex flex-col gap-gutter-md items-start">
            <h1 className="font-headline text-headline-lg text-on-surface">
              AI Assistant
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {route.productSlug
                ? `Assistant workspace is not connected yet. Selected product scope: ${route.productSlug}.`
                : 'Assistant workspace is not connected yet.'}
            </p>
            <a
              href={
                route.productSlug
                  ? `/products/${encodeURIComponent(route.productSlug)}`
                  : '/'
              }
              onClick={(event) =>
                handleSpaLinkClick(
                  event,
                  route.productSlug
                    ? `/products/${encodeURIComponent(route.productSlug)}`
                    : '/',
                  navigate
                )
              }
              className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded font-label text-label-sm"
            >
              {route.productSlug ? 'Back to product' : 'Back to catalog'}
            </a>
          </div>
        ) : (
          <CatalogPage
            externalSearch={submittedSearch}
            initialCategory={route.category}
            onClearExternalSearch={handleClearExternalSearch}
            onSelectProduct={(slug) => navigate(`/products/${encodeURIComponent(slug)}`)}
            onAskIntent={handleAskIntent}
            assistantNotice={assistantNotice}
          />
        )}
      </main>
    </div>
  );
}
