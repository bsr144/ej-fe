import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import Dashboard from '../pages/Dashboard';

const summary = {
  total_atm: 12,
  total_initiation_replenishment: 3,
  total_reconciliation_replenishment: 7,
  total_different_replenishment: 2,
  total_inactive_atm: 1,
};

const atmRow = {
  atm_id: 'A1',
  name: 'ATM Sudirman',
  location: 'Jakarta',
  merk: 'NCR',
  atm_label: 'TID-001',
  description: '',
  balance: 1000000,
  created_at: '2026-06-10T00:00:00Z',
  updated_at: '2026-06-10T00:00:00Z',
};

const mockState = {
  config: { url: 'http://test', pages: { dashboard: 'atm' } },
  auth: { token: null, isFirstLoggedIn: false, profile: { branchId: 'B1', roleId: 1 } },
};

const renderScreen = () => {
  const store = createStore((state = mockState) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('Dashboard', () => {
  it('shows loading then renders the summary counts and the ATM sub-view rows', async () => {
    server.use(
      http.get('*/dashboard', () =>
        HttpResponse.json({ data: summary, message: 'ok', meta: {} })
      ),
      http.get('*/atm', () =>
        HttpResponse.json({
          data: [atmRow],
          message: 'ok',
          meta: { total: 1, limit: 10, page: 1 },
        })
      )
    );

    const { container } = renderScreen();

    expect(
      container.querySelector('.spinner-loader-enabled')
    ).toBeInTheDocument();

    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(screen.getAllByText('Total ATM').length).toBeGreaterThan(0);
    expect(await screen.findByText('ATM Sudirman')).toBeInTheDocument();
  });

  it('renders the empty ATM sub-view when the list is []', async () => {
    server.use(
      http.get('*/dashboard', () =>
        HttpResponse.json({ data: summary, message: 'ok', meta: {} })
      ),
      http.get('*/atm', () =>
        HttpResponse.json({
          data: [],
          message: 'ok',
          meta: { total: 0, limit: 10, page: 1 },
        })
      )
    );

    renderScreen();

    expect(await screen.findByText('Tidak ada data')).toBeInTheDocument();
  });

  it('surfaces the error alert when the summary fetch fails', async () => {
    server.use(
      http.get('*/dashboard', () =>
        HttpResponse.json(
          { errors: [{ message: 'boom', code: 5000, field: '' }], meta: {} },
          { status: 500 }
        )
      ),
      http.get('*/atm', () =>
        HttpResponse.json({
          data: [],
          message: 'ok',
          meta: { total: 0, limit: 10, page: 1 },
        })
      )
    );

    renderScreen();

    expect(await screen.findByText('boom')).toBeInTheDocument();
  });
});
