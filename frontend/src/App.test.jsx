import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
    if (urlStr.startsWith('/api/products/aurora-x1/')) {
      return {
        ok: true,
        json: async () => ({
          id: 1,
          slug: 'aurora-x1',
          name: 'Aurora X1 Wireless Headphones',
          brand: 'Aurora',
          category: 'Audio',
          category_slug: 'audio',
          price: '199.00',
          in_stock: true,
          stock_count: 18,
          summary: 'Over-ear ANC headphones.',
          image: null,
          images: [],
          specs: { drivers: '40 mm dynamic' },
          warranty: { duration: '2-year limited warranty' },
          documents: [],
        }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        count: 1,
        page: 1,
        page_size: 6,
        total_pages: 1,
        brands: ['Aurora'],
        results: [
          {
            id: 1,
            slug: 'aurora-x1',
            name: 'Aurora X1 Wireless Headphones',
            brand: 'Aurora',
            category: 'Audio',
            category_slug: 'audio',
            price: '199.00',
            in_stock: true,
            stock_count: 18,
            summary: 'Over-ear ANC headphones.',
            image: null,
            images: [],
            specs: {},
          },
        ],
      }),
    };
  });
}

describe('ShopSense App', () => {
  afterEach(() => {
    window.history.pushState({}, '', '/');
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

  it('navigates from Catalog product link to ProductDetailPage', async () => {
    mockAppFetch({ healthOk: true });

    render(<App />);

    const productLink = await screen.findByRole('link', {
      name: 'Aurora X1 Wireless Headphones',
    });
    fireEvent.click(productLink);

    await waitFor(() => {
      expect(window.location.pathname).toBe('/products/aurora-x1');
      expect(
        screen.getByRole('heading', { name: 'Aurora X1 Wireless Headphones' })
      ).toBeInTheDocument();
    });
  });
});
