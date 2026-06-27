import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import DetailRekonsiliasi from '../pages/DetailRekonsiliasi';

const detailPayload = {
  replenishment_id: 'RPL-777',
  atm: {
    atm_id: 'A9',
    name: 'ATM Thamrin',
    atm_key: '10.0.0.9',
    atm_label: 'TML-09',
    location: 'Jakarta',
    updated_by: 'u1',
  },
  pic: { name: 'Budi', created_by: 'u2' },
  replenishment_datetime: '2026-06-01T00:00:00Z',
  updated_at: '2026-06-02T00:00:00Z',
  beginning_balance: 1000000,
  replenishment_balance: 2000000,
  ej_balance: 3000000,
  return_balance: 4000000,
  difference_balance: 0,
  replenishment_cartridges: [],
  status: 'REPLENISHMENT_ST_05',
  notes: 'catatan uji',
  bukti_foto_layar_image_url: null,
  surat_kerja_image_url: null,
};

const mockState = {
  config: { url: 'http://test' },
  auth: { token: null, profile: { roleId: 1, branchId: 'B1' } },
};

const renderScreen = () => {
  const store = createStore((state = mockState) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/rekonsiliasi/RPL-777']}>
          <Routes>
            <Route path='/rekonsiliasi/:id' element={<DetailRekonsiliasi />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('DetailRekonsiliasi', () => {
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

    expect(await screen.findByText('RPL-777')).toBeInTheDocument();
    expect(screen.getByText('ATM Thamrin')).toBeInTheDocument();
    expect(screen.getByText('Rekonsiliasi Sukses')).toBeInTheDocument();
    expect(screen.getByText('catatan uji')).toBeInTheDocument();
  });

  it('renders the empty detail (placeholders) when fields are empty', async () => {
    server.use(
      http.get('*/replenishments/:id', () =>
        HttpResponse.json({
          data: {
            ...detailPayload,
            replenishment_id: 'RPL-000',
            atm: { ...detailPayload.atm, atm_key: '' },
            pic: { name: '-', created_by: '' },
            notes: '',
          },
          message: 'ok',
          meta: { http_status: 200 },
        })
      )
    );

    renderScreen();

    expect(await screen.findByText('RPL-000')).toBeInTheDocument();
    // empty notes falls back to '-' (also used by empty pic names)
    expect(screen.getAllByText('-').length).toBeGreaterThan(0);
    // empty atm_key hides the IP Address row
    expect(screen.queryByText('IP Address ATM')).not.toBeInTheDocument();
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

    // the page header is rendered regardless of fetch outcome
    expect(screen.getByText('Detail Rekonsiliasi')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        container.querySelector('.spinner-loader-enabled')
      ).not.toBeInTheDocument()
    );
  });
});
