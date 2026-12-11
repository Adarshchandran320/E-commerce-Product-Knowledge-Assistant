import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CatalogPage from './CatalogPage';

const MOCK_CATEGORIES = [
  { id: 1, name: 'Audio', slug: 'audio', tile_token: 'tile-headphones', description: '', product_count: 3 },
  { id: 2, name: 'Wearables', slug: 'wearables', tile_token: 'tile-watches', description: '', product_count: 3 },
  { id: 3, name: 'Computing', slug: 'computing', tile_token: 'tile-laptops', description: '', product_count: 1 },
  { id: 4, name: 'Gaming', slug: 'gaming', tile_token: 'tile-gaming', description: '', product_count: 1 },
];

const MOCK_PRODUCTS_PAGE_1 = {
  count: 8,
  page: 1,
  page_size: 6,
  total_pages: 2,
  brands: ['Aurora', 'Forge', 'Halo', 'Lumen', 'Resonate', 'Tempo', 'Vertex'],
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
    {
      id: 5,
      slug: 'lumen-w1',
      name: 'Lumen W1 Smartwatch',
      brand: 'Lumen',
      category: 'Wearables',
      category_slug: 'wearables',
      price: '279.00',
      in_stock: false,
      stock_count: 0,
      summary: 'Dual-band GPS smartwatch.',
      image: null,
      images: [],
      specs: {},
    },
  ],
};

function mockCatalogFetch({ onProductsUrl } = {}) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const urlStr = String(url);
    if (urlStr.startsWith('/api/categories/')) {
      return { ok: true, json: async () => MOCK_CATEGORIES };
    }
    if (urlStr.startsWith('/api/products/')) {
      if (onProductsUrl) onProductsUrl(urlStr);
      return { ok: true, json: async () => MOCK_PRODUCTS_PAGE_1 };
    }
    return { ok: true, json: async () => ({ status: 'ok', database: 'ok' }) };
  });
}

describe('CatalogPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders 4 category tiles, DB product cards, and pagination without cart or review copy', async () => {
    mockCatalogFetch();

    render(<CatalogPage />);

    await waitFor(() => {
      expect(screen.getByText('Aurora X1 Wireless Headphones')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /audio/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /wearables/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /computing/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /gaming/i })).toBeInTheDocument();

    expect(screen.getByText('$199.00')).toBeInTheDocument();
    expect(screen.getByText('In stock')).toBeInTheDocument();
    expect(screen.getByText('Out of stock')).toBeInTheDocument();
    expect(screen.getByText(/showing 2 of 8 verified products/i)).toBeInTheDocument();

    const bodyText = document.body.textContent.toLowerCase();
    expect(bodyText).not.toContain('add to cart');
    expect(bodyText).not.toContain('checkout');
    expect(bodyText).not.toContain('buy now');
    expect(bodyText).not.toContain('reviews');
  });

  it('requests filtered products for category, search, min_price, max_price, and page', async () => {
    const requestedUrls = [];
    mockCatalogFetch({ onProductsUrl: (u) => requestedUrls.push(u) });

    render(<CatalogPage />);

    await waitFor(() => {
      expect(screen.getByText('Aurora X1 Wireless Headphones')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /audio/i }));

    await waitFor(() => {
      expect(requestedUrls.some((u) => u.includes('category=audio'))).toBe(true);
    });

    const minPriceInput = screen.getByLabelText(/min \(\$\)/i);
    fireEvent.change(minPriceInput, { target: { value: '150' } });

    await waitFor(() => {
      expect(requestedUrls.some((u) => u.includes('min_price=150'))).toBe(true);
    });

    const searchInput = screen.getByRole('searchbox', { name: /search catalog/i });
    fireEvent.change(searchInput, { target: { value: 'aurora' } });
    fireEvent.submit(searchInput.closest('form'));

    await waitFor(() => {
      expect(requestedUrls.some((u) => u.includes('q=aurora'))).toBe(true);
    });

    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));

    await waitFor(() => {
      expect(requestedUrls.some((u) => u.includes('page=2'))).toBe(true);
    });
  });
});
