import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import Master from '../pages/Master';

const userRow = {
  user_id: 'U1',
  name: 'Budi Manajer',
  role_name: 'Manajer',
  email: 'budi@example.com',
  phone: '08123',
  created_at: '2026-06-10T00:00:00Z',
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

const makeState = (masterPage: string) => ({
  config: { url: 'http://test', pages: { master: masterPage } },
  auth: { token: null, profile: { roleId: 3, branchId: 'B1' } },
});

const renderHub = (masterPage = 'user') => {
  const store = createStore((state = makeState(masterPage)) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Master />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

const userHandlers = () => [
  http.get('*/super-admin/users', () =>
    HttpResponse.json({
      data: [userRow],
      message: 'ok',
      meta: { total: 1, limit: 10, page: 1 },
    })
  ),
  http.get('*/super-admin/roles', () =>
    HttpResponse.json({
      data: [{ role_id: 1, name: 'Manajer' }],
      message: 'ok',
      meta: { total: 1, limit: 10, page: 1 },
    })
  ),
];

describe('Master hub', () => {
  it('renders the four tab labels and the heading', async () => {
    server.use(...userHandlers());
    renderHub('user');

    expect(screen.getByText('Master')).toBeInTheDocument();
    expect(screen.getByText('User')).toBeInTheDocument();
    expect(screen.getByText('Cabang')).toBeInTheDocument();
    expect(screen.getByText('ATM')).toBeInTheDocument();
    expect(screen.getByText('Denominasi')).toBeInTheDocument();
  });

  it('composes the User tab view from config.pages.master and loads its rows', async () => {
    server.use(...userHandlers());
    renderHub('user');

    expect(await screen.findByText('Budi Manajer')).toBeInTheDocument();
    expect(screen.getByText('Tambah User')).toBeInTheDocument();
  });

  it('composes the ATM tab view when config.pages.master is "atm"', async () => {
    server.use(
      http.get('*/atm', () =>
        HttpResponse.json({
          data: [atmRow],
          message: 'ok',
          meta: { total: 1, limit: 10, page: 1 },
        })
      )
    );
    renderHub('atm');

    expect(await screen.findByText('ATM Sudirman')).toBeInTheDocument();
    expect(screen.getByText('Tambah ATM')).toBeInTheDocument();
  });

  it('renders the empty User tab view when the list is []', async () => {
    server.use(
      http.get('*/super-admin/users', () =>
        HttpResponse.json({
          data: [],
          message: 'ok',
          meta: { total: 0, limit: 10, page: 1 },
        })
      ),
      http.get('*/super-admin/roles', () =>
        HttpResponse.json({
          data: [],
          message: 'ok',
          meta: { total: 0, limit: 10, page: 1 },
        })
      )
    );
    renderHub('user');

    expect(await screen.findByText('Tidak ada data')).toBeInTheDocument();
  });
});
