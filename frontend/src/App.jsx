import { useEffect, useState } from 'react';
import CatalogPage from './pages/CatalogPage';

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

export default function App() {
  const [health, setHealth] = useState({ state: 'checking', database: null });
  const [headerSearch, setHeaderSearch] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [assistantNotice, setAssistantNotice] = useState('');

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

  const { label: badgeLabel, badgeClass } =
    HEALTH_DISPLAY[health.state] ?? HEALTH_DISPLAY.checking;

  function handleHeaderSearchSubmit(event) {
    event.preventDefault();
    setSubmittedSearch(headerSearch);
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
              href="#catalog-grid"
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
                href="#catalog-grid"
                className="font-label text-label-lg text-primary"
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
        <CatalogPage
          externalSearch={submittedSearch}
          onClearExternalSearch={handleClearExternalSearch}
          onAskIntent={handleAskIntent}
          assistantNotice={assistantNotice}
        />
      </main>
    </div>
  );
}
