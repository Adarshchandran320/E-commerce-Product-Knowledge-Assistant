import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('ShopSense App smoke shell', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders ShopSense header and displays backend health status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'ok', database: 'ok' }),
    });

    render(<App />);

    expect(screen.getByRole('heading', { name: /shopsense/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Connected');
    });
    expect(screen.getByText(/\(db: ok\)/i)).toBeInTheDocument();
  });

  it('shows offline state when health check fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('network error'));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Offline');
    });
  });
});
