import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import AddNotesReplenisment from '../pages/AddNotesReplenisment';

const detailPayload = {
  replenishment_id: 'RPL-909',
  atm: {
    atm_id: 'A9',
    name: 'ATM Senayan',
    location: 'Jakarta',
    updated_by: 'u1',
  },
  pic: { name: 'Dewi', created_by: 'u2' },
  created_at: '2026-06-01T00:00:00Z',
  updated_at: '2026-06-02T00:00:00Z',
  beginning_balance: 1000000,
  replenishment_balance: 2000000,
  ej_balance: 3000000,
  return_balance: 4000000,
  replenishment_cartridges: [],
  status: 'REPLENISHMENT_ST_06',
  notes: 'selisih kas',
  bukti_foto_layar_image_url: null,
  surat_kerja_image_url: null,
};

const mockState = {
  config: { url: 'http://test' },
  auth: { token: null, profile: { roleId: 2, branchId: 'B1' } },
};

const renderScreen = () => {
  const store = createStore((state = mockState) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/add-notes/RPL-909']}>
          <Routes>
            <Route path='/add-notes/:id' element={<AddNotesReplenisment />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('AddNotesReplenisment', () => {
  it('shows loading then renders the selisih detail and notes textarea', async () => {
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

    expect(await screen.findByText('RPL-909')).toBeInTheDocument();
    expect(screen.getByText('A9 - ATM Senayan')).toBeInTheDocument();
    // pic.name fills both Penanggung Jawab and Diperiksa Oleh
    expect(screen.getAllByText('Dewi').length).toBeGreaterThan(0);
    // status REPLENISHMENT_ST_06 -> "Kasus Selisih"
    expect(screen.getByText('Kasus Selisih')).toBeInTheDocument();
    // notes are editable in a textarea seeded with the fetched value
    expect(screen.getByDisplayValue('selisih kas')).toBeInTheDocument();
    expect(screen.getByText('Kirim')).toBeInTheDocument();
  });

  it('lets the user edit the notes textarea', async () => {
    server.use(
      http.get('*/replenishments/:id', () =>
        HttpResponse.json({
          data: detailPayload,
          message: 'ok',
          meta: { http_status: 200 },
        })
      )
    );

    renderScreen();

    const textarea = await screen.findByDisplayValue('selisih kas');
    fireEvent.change(textarea, { target: { value: 'sudah dicek' } });
    expect(screen.getByDisplayValue('sudah dicek')).toBeInTheDocument();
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

    expect(screen.getByText('Detail Rekonsiliasi')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        container.querySelector('.spinner-loader-enabled')
      ).not.toBeInTheDocument()
    );
  });
});
