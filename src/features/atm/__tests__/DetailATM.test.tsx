import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import DetailATM from '../pages/DetailATM';

const atmPayload = {
  atm_id: 'ATM-001',
  name: 'ATM Sudirman',
  Branch: { branch_id: 'B1', name: 'Cabang Sudirman' },
  location: 'Jakarta',
  merk: 'ncr',
  account_no: '1234567890',
  description: 'ATM lobi utama',
  balance: 5000000,
  updated_at: '2026-06-10T00:00:00Z',
  atm_key: '10.0.0.1',
  atm_label: 'SDM-01',
};

const denominatorPayload = {
  atm_denominator_id: 5,
  denominator_value_1: 100000,
  denominator_value_2: 50000,
  denominator_value_3: 20000,
  denominator_value_4: 10000,
};

const replenishmentRow = {
  replenishment_id: 'RPL-001',
  atm: { name: 'ATM Sudirman' },
  status: 'REPLENISHMENT_ST_05',
  updated_at: '2026-06-11T00:00:00Z',
  beginning_balance: 1000000,
  replenishment_balance: 2000000,
  ej_balance: 3000000,
  return_balance: 4000000,
  difference_balance: 0,
};

const makeState = (roleId: number) => ({
  config: { url: 'http://test' },
  auth: { token: null, profile: { roleId, branchId: 'B1' } },
});

const renderScreen = (roleId = 2) => {
  const store = createStore((state = makeState(roleId)) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const initialEntry = {
    pathname: '/atm/ATM-001',
    state: {
      id: 'ATM-001',
      name: 'ATM Sudirman',
      location: 'Jakarta',
      merk: 'ncr',
      description: 'ATM lobi utama',
    },
  };
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path='/atm/:id' element={<DetailATM />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('DetailATM', () => {
  it('loads and renders the ATM detail + denominator + replenishment row', async () => {
    server.use(
      http.get('*/atm/:id/atm-denominator', () =>
        HttpResponse.json({
          data: denominatorPayload,
          message: 'ok',
          meta: { http_status: 200 },
        })
      ),
      http.get('*/atm/:id', () =>
        HttpResponse.json({
          data: atmPayload,
          message: 'ok',
          meta: { http_status: 200 },
        })
      ),
      http.get('*/replenishments', () =>
        HttpResponse.json({
          data: [replenishmentRow],
          message: 'ok',
          meta: { total: 1, limit: 10, page: 1 },
        })
      )
    );

    renderScreen(2);

    // header renders immediately
    expect(screen.getByText('Detail ATM')).toBeInTheDocument();
    // detail fields land from the envelope
    expect(await screen.findByText('ATM-001')).toBeInTheDocument();
    // name appears in the info card (and again in the replenishment row)
    expect(screen.getAllByText('ATM Sudirman').length).toBeGreaterThan(0);
    expect(screen.getByText('Cabang Sudirman')).toBeInTheDocument();
    expect(screen.getByText('1234567890')).toBeInTheDocument();
    // role 2 shows the replenishment history table
    expect(await screen.findByText('RPL-001')).toBeInTheDocument();
    expect(screen.getByText('Rekonsiliasi Sukses')).toBeInTheDocument();
  });

  it('hides the replenishment history table for role 3', async () => {
    server.use(
      http.get('*/atm/:id/atm-denominator', () =>
        HttpResponse.json({
          data: denominatorPayload,
          message: 'ok',
          meta: { http_status: 200 },
        })
      ),
      http.get('*/atm/:id', () =>
        HttpResponse.json({
          data: atmPayload,
          message: 'ok',
          meta: { http_status: 200 },
        })
      )
    );

    renderScreen(3);

    expect(await screen.findByText('ATM-001')).toBeInTheDocument();
    expect(screen.queryByText('Riwayat Isi Ulang')).not.toBeInTheDocument();
  });

  it('stays mounted and clears loading on a 500 error', async () => {
    server.use(
      http.get('*/atm/:id/atm-denominator', () =>
        HttpResponse.json(
          { errors: [{ message: 'boom', code: 5000, field: '' }], meta: {} },
          { status: 500 }
        )
      ),
      http.get('*/atm/:id', () =>
        HttpResponse.json(
          { errors: [{ message: 'boom', code: 5000, field: '' }], meta: {} },
          { status: 500 }
        )
      ),
      http.get('*/replenishments', () =>
        HttpResponse.json(
          { errors: [{ message: 'boom', code: 5000, field: '' }], meta: {} },
          { status: 500 }
        )
      )
    );

    const { container } = renderScreen(2);

    expect(screen.getByText('Detail ATM')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        container.querySelector('.spinner-loader-enabled')
      ).not.toBeInTheDocument()
    );
  });
});
