import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import DetailReplenishment from '../pages/DetailReplenishment';

const detailPayload = {
  replenishment_id: 'RPL-321',
  atm: {
    atm_id: 'A3',
    name: 'ATM Kuningan',
    atm_key: '10.0.0.3',
    atm_label: 'KNG-03',
    location: 'Jakarta',
    updated_by: 'u1',
  },
  pic: { name: 'Sari', created_by: 'u2' },
  replenishment_datetime: '2026-06-01T00:00:00Z',
  beginning_balance: 1000000,
  replenishment_balance: 2000000,
  replenishment_cartridges: [],
  status: 'REPLENISHMENT_ST_01',
  notes: 'catatan replenishment',
};

const makeState = (roleId: number) => ({
  config: { url: 'http://test' },
  auth: { token: null, profile: { roleId, branchId: 'B1' } },
});

const renderScreen = (roleId = 2) => {
  const store = createStore((state = makeState(roleId)) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/replenishment/RPL-321']}>
          <Routes>
            <Route
              path='/replenishment/:id'
              element={<DetailReplenishment />}
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('DetailReplenishment', () => {
  it('shows loading then renders the replenishment detail from the envelope', async () => {
    server.use(
      http.get('*/replenishments/:id', () =>
        HttpResponse.json({
          data: detailPayload,
          message: 'ok',
          meta: { http_status: 200 },
        })
      )
    );

    const { container } = renderScreen();

    expect(
      container.querySelector('.spinner-loader-enabled')
    ).toBeInTheDocument();

    expect(await screen.findByText('RPL-321')).toBeInTheDocument();
    expect(screen.getByText('ATM Kuningan')).toBeInTheDocument();
    // pic.name fills both Penanggung Jawab and Diperiksa Oleh
    expect(screen.getAllByText('Sari').length).toBeGreaterThan(0);
    expect(screen.getByText('catatan replenishment')).toBeInTheDocument();
    // status REPLENISHMENT_ST_01 -> "Inisiasi"
    expect(screen.getByText('Inisiasi')).toBeInTheDocument();
  });

  it('shows the approve/reject actions for role 1 on status ST_01', async () => {
    server.use(
      http.get('*/replenishments/:id', () =>
        HttpResponse.json({
          data: detailPayload,
          message: 'ok',
          meta: { http_status: 200 },
        })
      )
    );

    renderScreen(1);

    expect(await screen.findByText('RPL-321')).toBeInTheDocument();
    expect(screen.getByText('Setujui')).toBeInTheDocument();
    expect(screen.getByText('Tolak')).toBeInTheDocument();
  });

  it('hides the approve/reject actions for role 2', async () => {
    server.use(
      http.get('*/replenishments/:id', () =>
        HttpResponse.json({
          data: detailPayload,
          message: 'ok',
          meta: { http_status: 200 },
        })
      )
    );

    renderScreen(2);

    expect(await screen.findByText('RPL-321')).toBeInTheDocument();
    expect(screen.queryByText('Setujui')).not.toBeInTheDocument();
  });

  it('stays mounted and clears loading on a 500 error', async () => {
    server.use(
      http.get('*/replenishments/:id', () =>
        HttpResponse.json(
          { errors: [{ message: 'boom', code: 5000, field: '' }], meta: {} },
          { status: 500 }
        )
      )
    );

    const { container } = renderScreen();

    expect(screen.getByText('Detail Replenishment')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        container.querySelector('.spinner-loader-enabled')
      ).not.toBeInTheDocument()
    );
  });
});
