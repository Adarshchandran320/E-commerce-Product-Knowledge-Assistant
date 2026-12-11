import { useEffect, useState } from 'react';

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

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body flex flex-col">
      <header className="border-b border-outline-variant bg-surface px-page-margin py-gutter-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center px-gutter-sm py-gutter-xs rounded-md bg-primary text-on-primary font-label text-label-sm">
              SS
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              ShopSense
            </h1>
          </div>
          <span
            role="status"
            className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ease-state-change ${badgeClass}`}
          >
            {badgeLabel}
          </span>
        </div>
      </header>

      <main className="flex-1 px-page-margin py-section">
        <section className="max-w-7xl mx-auto bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="inline-flex self-start px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
            Product knowledge assistant
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Source-grounded electronics catalog and documentation assistant
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Backend API status:{' '}
            <span className="font-mono text-mono-sm text-on-surface">
              /api/health/ → {badgeLabel}
              {health.database ? ` (db: ${health.database})` : ''}
            </span>
          </p>
        </section>
      </main>
    </div>
  );
}
