import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import InputATM from '../pages/InputATM';

const branchList = [
  {
    branch_id: 'B1',
    code: 'SDM',
    name: 'Cabang Sudirman',
    location: 'Jakarta',
    root_id: null,
  },
];

const denominatorList = [
  { denominator_id: 'D1', value: 100000 },
  { denominator_id: 'D2', value: 50000 },
];

const mockState = {
  config: { url: 'http://test' },
  auth: { token: null, profile: { roleId: 3, branchId: 'B1' } },
};

const renderScreen = (path = '/add-atm') => {
  const store = createStore((state = mockState) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path='/add-atm' element={<InputATM />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

const baseHandlers = () => [
  http.get('*/branches', () =>
    HttpResponse.json({
      data: branchList,
      message: 'ok',
      meta: { total: 1, limit: 10, page: 1 },
    })
  ),
  http.get('*/denominators/list', () =>
    HttpResponse.json({
      data: denominatorList,
      message: 'ok',
      meta: { total: 2, limit: 10, page: 1 },
    })
  ),
];

describe('InputATM', () => {
  it('renders the create form and loads the branch dropdown', async () => {
    server.use(...baseHandlers());

    renderScreen('/add-atm');

    expect(screen.getByText('Tambah ATM')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Nama ATM')).toBeInTheDocument();
    // submit reads "Tambahkan" in create mode
    expect(screen.getByText('Tambahkan')).toBeInTheDocument();
    // branch option resolves from the loaded list
    await waitFor(() =>
      expect(screen.getByText('Pilih Cabang')).toBeInTheDocument()
    );
  });

  it('keeps submit disabled until required fields are filled, then creates ATM + denominator', async () => {
    let postedAtm = false;
    let postedDenominator = false;
    server.use(
      ...baseHandlers(),
      http.post('*/atm', async () => {
        postedAtm = true;
        return HttpResponse.json({
          data: { id: 'ATM-NEW' },
          message: 'ok',
          meta: { http_status: 200 },
        });
      }),
      http.post('*/atm-denominators', async () => {
        postedDenominator = true;
        return HttpResponse.json({
          data: {},
          message: 'ok',
          meta: { http_status: 200 },
        });
      })
    );

    renderScreen('/add-atm');

    const submitBtn = screen.getByText('Tambahkan').closest('button')!;
    expect(submitBtn).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText('Nama ATM'), {
      target: { value: 'ATM Baru' },
    });
    fireEvent.change(screen.getByPlaceholderText('Lokasi'), {
      target: { value: 'Bandung' },
    });
    // NCR satisfies merk without requiring an IP address
    fireEvent.click(screen.getByDisplayValue('ncr'));

    await waitFor(() => expect(submitBtn).not.toBeDisabled());

    fireEvent.click(submitBtn);

    // success alert message from the create flow
    expect(
      await screen.findByText('ATM Berhasil Ditambahkan!')
    ).toBeInTheDocument();
    expect(postedAtm).toBe(true);
    expect(postedDenominator).toBe(true);
  });

  it('shows an error alert when create fails', async () => {
    server.use(
      ...baseHandlers(),
      http.post('*/atm', () =>
        HttpResponse.json(
          {
            errors: [{ message: 'Gagal menambahkan ATM', code: 4000, field: '' }],
            meta: {},
          },
          { status: 400 }
        )
      )
    );

    renderScreen('/add-atm');

    fireEvent.change(screen.getByPlaceholderText('Nama ATM'), {
      target: { value: 'ATM Baru' },
    });
    fireEvent.change(screen.getByPlaceholderText('Lokasi'), {
      target: { value: 'Bandung' },
    });
    fireEvent.click(screen.getByDisplayValue('ncr'));

    const submitBtn = screen.getByText('Tambahkan').closest('button')!;
    await waitFor(() => expect(submitBtn).not.toBeDisabled());
    fireEvent.click(submitBtn);

    expect(
      await screen.findByText('Gagal menambahkan ATM')
    ).toBeInTheDocument();
  });
});
