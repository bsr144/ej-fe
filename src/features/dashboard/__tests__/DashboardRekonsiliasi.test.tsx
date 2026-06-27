import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import DashboardRekonsiliasi from '../components/DashboardRekonsiliasi';

const sampleRow = {
  replenishment_id: 'RPL-001',
  atm: { atm_id: 'A1', name: 'ATM Sudirman', atm_label: 'TID-001' },
  status: 'REPLENISHMENT_ST_05',
  updated_at: '2026-06-10T00:00:00Z',
  beginning_balance: 1000000,
  replenishment_balance: 2000000,
  ej_balance: 3000000,
  return_balance: 4000000,
  difference_balance: 0,
};

const mockState = {
  config: { url: 'http://test' },
  auth: { token: null, profile: { branchId: 'B1' } },
};

const months = [
  { value: '01', name: 'Januari' },
  { value: '02', name: 'Februari' },
  { value: '03', name: 'Maret' },
  { value: '04', name: 'April' },
  { value: '05', name: 'Mei' },
  { value: '06', name: 'Juni' },
  { value: '07', name: 'Juli' },
  { value: '08', name: 'Agustus' },
  { value: '09', name: 'September' },
  { value: '10', name: 'Oktober' },
  { value: '11', name: 'November' },
  { value: '12', name: 'Desember' },
];

const renderScreen = () => {
  const store = createStore((state = mockState) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <DashboardRekonsiliasi
            listMonth={() => months}
            listYear={() => [{ value: '2026', name: '2026' }]}
          />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('DashboardRekonsiliasi', () => {
  it('shows loading then renders rows from the mocked envelope', async () => {
    server.use(
      http.get('*/replenishments', () =>
        HttpResponse.json({
          data: [sampleRow],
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
    expect(screen.getByText('RPL-001')).toBeInTheDocument();
    expect(screen.getByText('Rekonsiliasi')).toBeInTheDocument();
  });

  it('renders the empty state when data is []', async () => {
    server.use(
      http.get('*/replenishments', () =>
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

  it('renders the empty state on a 500 error', async () => {
    server.use(
      http.get('*/replenishments', () =>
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
