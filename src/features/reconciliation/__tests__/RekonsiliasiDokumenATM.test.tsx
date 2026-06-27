import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import RekonsiliasiDokumenATM from '../pages/RekonsiliasiDokumenATM';

const sampleRow = {
  transaction_id: 'TRX-1',
  card_number: '1234',
  account_number: '5678',
  resi_number: 'RESI-1',
  date_time: '2026-06-10T00:00:00Z',
  total: 50000,
  total_different: 0,
  type: 'WITHDRAWAL',
  pembeda: ['ej'],
  alasan: 'Selisih nominal',
  status: 'Unchecked',
  source: 'EJ',
};

const mockState = {
  config: { url: 'http://test' },
  auth: { token: null, profile: { branchId: 'B1' } },
};

const initialLocation = {
  pathname: '/rekonsiliasi-dokumen/2026-06-10/A9',
  state: { atmId: 'A9', atmName: 'ATM Thamrin', date: '2026-06-10' },
};

const renderScreen = () => {
  const store = createStore((state = mockState) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialLocation]}>
          <Routes>
            <Route
              path='/rekonsiliasi-dokumen/:tgl/:id'
              element={<RekonsiliasiDokumenATM />}
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('RekonsiliasiDokumenATM', () => {
  it('shows loading then renders rows from the mocked envelope', async () => {
    server.use(
      http.get('*/reconciliation/day/atm', () =>
        HttpResponse.json({
          data: { transactions: [sampleRow] },
          message: 'ok',
          meta: { total: 1, limit: 10, page: 1 },
        })
      )
    );

    const { container } = renderScreen();

    expect(
      container.querySelector('.spinner-loader-enabled')
    ).toBeInTheDocument();

    expect(await screen.findByText('RESI-1')).toBeInTheDocument();
    expect(screen.getByText('Selisih nominal')).toBeInTheDocument();
    // ATM info card composed from location.state
    expect(screen.getByText('A9 - ATM Thamrin')).toBeInTheDocument();
  });

  it('renders the empty state when transactions is []', async () => {
    server.use(
      http.get('*/reconciliation/day/atm', () =>
        HttpResponse.json({
          data: { transactions: [] },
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
      http.get('*/reconciliation/day/atm', () =>
        HttpResponse.json(
          { errors: [{ message: 'boom', code: 5000, field: '' }], meta: {} },
          { status: 500 }
        )
      )
    );

    const { container } = renderScreen();

    expect(await screen.findByText('Tidak ada data')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        container.querySelector('.spinner-loader-enabled')
      ).not.toBeInTheDocument()
    );
  });
});
