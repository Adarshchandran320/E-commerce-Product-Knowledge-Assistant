import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

function mockAppFetch({ healthOk = true } = {}) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const urlStr = String(url);
    if (urlStr.startsWith('/api/health/')) {
      if (!healthOk) throw new Error('network error');
      return { ok: true, json: async () => ({ status: 'ok', database: 'ok' }) };
    }
    if (urlStr.startsWith('/api/categories/')) {
      return { ok: true, json: async () => [] };
    }
    return {
      ok: true,
      json: async () => ({
        count: 0,
        page: 1,
        page_size: 6,
        total_pages: 1,
        brands: [],
        results: [],
      }),
    };
  });
}

describe('ShopSense App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders ShopSense header, catalog hero, and connected backend status', async () => {
    mockAppFetch({ healthOk: true });

    render(<App />);

    expect(screen.getByText('ShopSense')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /ask anything about our products/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Connected')).toBeInTheDocument();
    });
  });

  it('shows offline state when health check fails', async () => {
    mockAppFetch({ healthOk: false });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Offline')).toBeInTheDocument();
    });
  });
});
