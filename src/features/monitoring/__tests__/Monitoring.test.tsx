import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import Monitoring from '../pages/Monitoring';

const sampleRow = {
  atm_name: 'ATM Sudirman',
  total_missmatch: 7,
  total_checked_missmatch: 3,
};

const mockState = {
  config: { url: 'http://test' },
  auth: { token: null, profile: { branchId: 'B1' } },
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
          <Monitoring />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('Monitoring', () => {
  it('shows loading then renders rows and summary from the mocked envelope', async () => {
    server.use(
      http.get('*/monitoring/reconciliation/day', () =>
        HttpResponse.json({
          data: {
            amount_missmatch: 1500000,
            total_missmatch: 12,
            atm_list: [sampleRow],
          },
          message: 'ok',
          meta: { total: 1, limit: 10, page: 1 },
        })
      )
    );

    const { container } = renderScreen();

    expect(
      container.querySelector('.spinner-loader-enabled')
    ).toBeInTheDocument();

    expect(await screen.findByText('ATM Sudirman')).toBeInTheDocument();
    expect(screen.getByText('Rp 1.500.000')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('renders the empty state when atm_list is []', async () => {
    server.use(
      http.get('*/monitoring/reconciliation/day', () =>
        HttpResponse.json({
          data: { amount_missmatch: 0, total_missmatch: 0, atm_list: [] },
          message: 'ok',
          meta: { total: 0, limit: 10, page: 1 },
        })
      )
    );

    renderScreen();

    expect(await screen.findByText('Tidak ada data')).toBeInTheDocument();
  });

  it('renders the empty state on a 500 error', async () => {
    server.use(
      http.get('*/monitoring/reconciliation/day', () =>
        HttpResponse.json(
          { errors: [{ message: 'boom', code: 5000, field: '' }], meta: {} },
          { status: 500 }
        )
      )
    );

    renderScreen();

    expect(await screen.findByText('Tidak ada data')).toBeInTheDocument();
  });
});
