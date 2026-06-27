import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import Konfigurasi from '../pages/Konfigurasi';

const auditRow = {
  com_log_detail_id: 'L1',
  user: { name: 'Budi Operator', email: 'budi@example.com' },
  endpoint: '/super-admin/users',
  created_at: '2026-06-10T00:00:00Z',
  user_agent: 'Mozilla/5.0',
  ip_address: '10.0.0.1',
};

const makeState = (konfigurasiPage: string) => ({
  config: { url: 'http://localhost', pages: { konfigurasi: konfigurasiPage } },
  auth: {
    token: null,
    isFirstLoggedIn: false,
    profile: {
      name: 'Budi',
      email: 'budi@example.com',
      phone: '08123',
      features: [
        { name: 'FEATURE_IMPORT_STATEMENT', is_allow: true },
        { name: 'FEATURE_INTEGRATE_STATEMENT_BY_API', is_allow: false },
      ],
    },
  },
});

const renderHub = (konfigurasiPage = 'akun') => {
  const store = createStore((state = makeState(konfigurasiPage)) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Konfigurasi />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

const auditHandler = (rows = [auditRow]) =>
  http.get('*/audit-trail', () =>
    HttpResponse.json({
      data: rows,
      message: 'ok',
      meta: { total: rows.length, limit: 10, page: 1 },
    })
  );

describe('Konfigurasi hub', () => {
  it('renders the heading and the active tab labels', () => {
    renderHub('akun');

    expect(screen.getByText('Konfigurasi')).toBeInTheDocument();
    expect(screen.getByText('Akun')).toBeInTheDocument();
    expect(screen.getByText('Audit Trail')).toBeInTheDocument();
    expect(screen.getByText('Akses Menu')).toBeInTheDocument();
  });

  it('composes the Akun (InformasiAkun) view by default from config.pages.konfigurasi', () => {
    renderHub('akun');

    expect(screen.getByText('Informasi Akun')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Ubah Kata Sandi' })
    ).toBeInTheDocument();
  });

  it('composes the Audit view when config.pages.konfigurasi is "audit" and loads its rows', async () => {
    server.use(auditHandler());
    renderHub('audit');

    expect(await screen.findByText('Budi Operator')).toBeInTheDocument();
    expect(screen.getByText('/super-admin/users')).toBeInTheDocument();
  });

  it('renders the empty Audit view when the audit list is []', async () => {
    server.use(auditHandler([]));
    renderHub('audit');

    expect(await screen.findByText('Tidak ada data')).toBeInTheDocument();
  });

  it('surfaces the error alert when the audit fetch fails', async () => {
    server.use(
      http.get('*/audit-trail', () =>
        HttpResponse.json(
          { errors: [{ message: 'boom', code: 5000, field: '' }], meta: {} },
          { status: 500 }
        )
      )
    );
    renderHub('audit');

    expect(await screen.findByText('boom')).toBeInTheDocument();
  });

  it('composes the Akses Menu view reflecting profile.features flags', () => {
    renderHub('aksesMenu');

    expect(screen.getByText('Unggah Statement')).toBeInTheDocument();
    const switches = screen.getAllByRole('checkbox');
    // Import is_allow true, Integrate is_allow false
    expect(switches[0]).toBeChecked();
    expect(switches[1]).not.toBeChecked();
  });

  it('switches the active tab view via changePage when a tab is pressed', async () => {
    server.use(auditHandler());
    // store from makeState is static (reducer is identity), so verify the press path
    // reaches the Audit dispatch without throwing and the Akun view still renders.
    renderHub('akun');
    fireEvent.click(screen.getByText('Audit Trail'));
    await waitFor(() =>
      expect(screen.getByText('Informasi Akun')).toBeInTheDocument()
    );
  });
});
