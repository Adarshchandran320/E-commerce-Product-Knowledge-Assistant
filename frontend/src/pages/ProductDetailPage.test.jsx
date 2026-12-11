import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProductDetailPage from './ProductDetailPage';

const MOCK_PRODUCT_DETAIL = {
  id: 1,
  slug: 'aurora-x1',
  name: 'Aurora X1 Wireless Headphones',
  brand: 'Aurora',
  category: 'Audio',
  category_slug: 'audio',
  price: '199.00',
  in_stock: true,
  stock_count: 18,
  summary: 'Over-ear Bluetooth headphones with active noise cancellation.',
  image: null,
  images: [],
  specs: {
    battery_life: 'up to 40 hours (ANC off), 30 hours (ANC on)',
    drivers: '40 mm dynamic',
  },
  warranty: {
    duration: 'Aurora X1 Wireless Headphones is covered by a 2-year limited warranty from the date of delivery.',
    coverage: 'Covers manufacturing defects in the headphones, battery, and charging port.',
    exclusions: 'Does not cover accidental drops or liquid damage.',
    how_to_claim: 'Contact Aurora support with your order number.',
  },
  documents: [
    {
      id: 1,
      title: 'Aurora X1 Wireless Headphones — User Manual',
      doc_type: 'manual',
      file_path: 'data/documents/aurora-x1/manual.md',
      revision: '1.0',
      raw_url: '/api/products/aurora-x1/documents/1/raw/',
    },
    {
      id: 2,
      title: 'Aurora X1 Wireless Headphones — Warranty',
      doc_type: 'warranty',
      file_path: 'data/documents/aurora-x1/warranty.md',
      revision: '1.0',
      raw_url: '/api/products/aurora-x1/documents/2/raw/',
    },
    {
      id: 3,
      title: 'Aurora X1 Wireless Headphones — FAQ',
      doc_type: 'faq',
      file_path: 'data/documents/aurora-x1/faq.md',
      revision: '1.0',
      raw_url: '/api/products/aurora-x1/documents/3/raw/',
    },
  ],
};

describe('ProductDetailPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders product metadata, accessible Specs/Documents/Warranty tabs, and sticky assistant link', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => MOCK_PRODUCT_DETAIL,
    });

    render(<ProductDetailPage slug="aurora-x1" />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Aurora X1 Wireless Headphones' })
      ).toBeInTheDocument();
    });

    expect(screen.getByText('$199.00')).toBeInTheDocument();
    expect(screen.getByText('In stock')).toBeInTheDocument();
    expect(screen.getByText('40 mm dynamic')).toBeInTheDocument();

    const specsTab = screen.getByRole('tab', { name: 'Specs' });
    const docsTab = screen.getByRole('tab', { name: 'Documents' });
    const warrantyTab = screen.getByRole('tab', { name: 'Warranty' });

    expect(specsTab).toHaveAttribute('aria-selected', 'true');

    // Switch via keyboard ArrowRight to Documents
    fireEvent.keyDown(specsTab, { key: 'ArrowRight' });
    expect(docsTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByText('Aurora X1 Wireless Headphones — User Manual')
    ).toBeInTheDocument();
    const viewLinks = screen.getAllByRole('link', { name: 'View' });
    expect(viewLinks[0]).toHaveAttribute(
      'href',
      '/api/products/aurora-x1/documents/1/raw/'
    );

    // Switch via click to Warranty
    fireEvent.click(warrantyTab);
    expect(warrantyTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByText(/covered by a 2-year limited warranty/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Contact Aurora support with your order number/i)
    ).toBeInTheDocument();

    // Sticky "Ask about this product" non-functional shell + link to /assistant?product=<slug>
    const askLink = screen.getByRole('link', { name: /open in ai assistant/i });
    expect(askLink).toHaveAttribute('href', '/assistant?product=aurora-x1');
    expect(
      screen.getByPlaceholderText(/ask about aurora x1 wireless headphones/i)
    ).toBeDisabled();

    const bodyText = document.body.textContent.toLowerCase();
    expect(bodyText).not.toContain('add to cart');
    expect(bodyText).not.toContain('checkout');
    expect(bodyText).not.toContain('reviews');
  });

  it('switches active gallery image when thumbnail buttons are clicked', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...MOCK_PRODUCT_DETAIL,
        image: '/img/front.png',
        images: ['/img/front.png', '/img/side.png'],
      }),
    });

    render(<ProductDetailPage slug="aurora-x1" />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Aurora X1 Wireless Headphones' })
      ).toBeInTheDocument();
    });

    const mainImage = screen.getByAltText('Aurora X1 Wireless Headphones');
    expect(mainImage).toHaveAttribute('src', '/img/front.png');

    fireEvent.click(screen.getByRole('button', { name: /view image 2/i }));
    expect(mainImage).toHaveAttribute('src', '/img/side.png');
  });
});
