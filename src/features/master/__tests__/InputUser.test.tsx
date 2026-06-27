import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import InputUser from '../pages/InputUser';

const branchList = [
  {
    branch_id: 'B1',
    code: 'SDM',
    name: 'Cabang Sudirman',
    location: 'Jakarta',
    root_id: null,
  },
];

const roleList = [{ role_id: 1, name: 'Manajer' }];

const mockState = {
  config: { url: 'http://test' },
  auth: { token: null, profile: { roleId: 3, branchId: 'B1' } },
};

const renderScreen = (path = '/add-user') => {
  const store = createStore((state = mockState) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path='/add-user' element={<InputUser />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

const baseHandlers = () => [
  http.get('*/super-admin/roles', () =>
    HttpResponse.json({
      data: roleList,
      message: 'ok',
      meta: { total: 1, limit: 10, page: 1 },
    })
  ),
  http.get('*/branches', () =>
    HttpResponse.json({
      data: branchList,
      message: 'ok',
      meta: { total: 1, limit: 10, page: 1 },
    })
  ),
];

const fillValidForm = () => {
  fireEvent.change(screen.getByPlaceholderText('Nama User'), {
    target: { value: 'Budi' },
  });
  fireEvent.change(screen.getByPlaceholderText('Email User'), {
    target: { value: 'budi@example.com' },
  });
  fireEvent.change(screen.getByPlaceholderText('Nomor Telepon'), {
    target: { value: '08123456789' },
  });
  fireEvent.change(screen.getByPlaceholderText('Password'), {
    target: { value: 'Passw0rd!' },
  });
  fireEvent.change(screen.getByPlaceholderText('Konfirmasi Password'), {
    target: { value: 'Passw0rd!' },
  });
};

describe('InputUser', () => {
  it('renders the create form with the add title and submit label', async () => {
    server.use(...baseHandlers());
    renderScreen('/add-user');

    expect(screen.getByText('Tambah User')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Nama User')).toBeInTheDocument();
    expect(screen.getByText('Tambahkan')).toBeInTheDocument();
  });

  it('keeps submit disabled until required fields are valid, then creates the user + assigns role', async () => {
    let postedUser = false;
    let assignedRole = false;
    server.use(
      ...baseHandlers(),
      http.post('*/super-admin/users', async () => {
        postedUser = true;
        return HttpResponse.json({
          data: { id: 'U-NEW' },
          message: 'ok',
          meta: { http_status: 200 },
        });
      }),
      http.post('*/super-admin/role-users', async () => {
        assignedRole = true;
        return HttpResponse.json({
          data: {},
          message: 'ok',
          meta: { http_status: 200 },
        });
      })
    );

    renderScreen('/add-user');

    const submitBtn = screen.getByText('Tambahkan').closest('button')!;
    expect(submitBtn).toBeDisabled();

    fillValidForm();

    await waitFor(() => expect(submitBtn).not.toBeDisabled());
    fireEvent.click(submitBtn);

    expect(await screen.findByText('Tambah User Berhasil!')).toBeInTheDocument();
    expect(postedUser).toBe(true);
    expect(assignedRole).toBe(true);
  });

  it('shows an error alert when create fails', async () => {
    server.use(
      ...baseHandlers(),
      http.post('*/super-admin/users', () =>
        HttpResponse.json(
          {
            errors: [{ message: 'Email sudah dipakai', code: 4000, field: '' }],
            meta: {},
          },
          { status: 400 }
        )
      )
    );

    renderScreen('/add-user');

    fillValidForm();

    const submitBtn = screen.getByText('Tambahkan').closest('button')!;
    await waitFor(() => expect(submitBtn).not.toBeDisabled());
    fireEvent.click(submitBtn);

    expect(await screen.findByText('Email sudah dipakai')).toBeInTheDocument();
  });
});
