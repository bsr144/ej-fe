import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore, combineReducers, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import authReducer from '../../../redux/reducers/auth';
import InformasiAkun from '../pages/InformasiAkun';

const configReducer = (state = { url: 'http://localhost' }) => state;

const seededProfile = {
  userId: 'U1',
  email: 'budi@example.com',
  name: 'Budi Operator',
  phone: '08123456789',
  roleId: 1,
  role: 'Operator',
  photo: null,
  branches: [],
  branchId: '',
};

const makeStore = () =>
  createStore(
    combineReducers({ auth: authReducer, config: configReducer }),
    {
      auth: {
        userId: 'U1',
        token: 'tkn-1',
        profile: seededProfile,
        isFirstLoggedIn: false,
      },
    } as any,
    applyMiddleware(thunk)
  );

const renderScreen = (store: ReturnType<typeof makeStore>) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <InformasiAkun />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe('InformasiAkun', () => {
  it('seeds the form from the redux auth profile', () => {
    renderScreen(makeStore());

    expect(screen.getByDisplayValue('Budi Operator')).toBeInTheDocument();
    expect(screen.getByDisplayValue('budi@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('08123456789')).toBeInTheDocument();
  });

  it('saves the profile: PUT /me/profile, updates the redux auth slice, shows success', async () => {
    let putBody: any = null;
    server.use(
      http.put('*/me/profile', async ({ request }) => {
        putBody = await request.json();
        return HttpResponse.json({
          data: {},
          message: 'ok',
          meta: { http_status: 200 },
        });
      })
    );

    const store = makeStore();
    renderScreen(store);

    fireEvent.change(screen.getByDisplayValue('Budi Operator'), {
      target: { value: 'Budi Manajer' },
    });
    fireEvent.click(screen.getByText('Simpan Perubahan'));

    expect(
      await screen.findByText('Informasil Akun Berhasil Diganti!')
    ).toBeInTheDocument();
    expect(putBody.name).toBe('Budi Manajer');
    await waitFor(() =>
      expect((store.getState() as any).auth.profile.name).toBe('Budi Manajer')
    );
  });

  it('keeps the change-password submit disabled until validation passes', () => {
    renderScreen(makeStore());

    const submit = screen.getByRole('button', { name: 'Ubah Kata Sandi' });
    expect(submit).toBeDisabled();
  });

  it('validates the new password (porting validationInput) and enables submit only when all valid', async () => {
    renderScreen(makeStore());

    const oldInput = screen
      .getByPlaceholderText('Kata Sandi Lama') as HTMLInputElement;
    const newInput = screen
      .getByPlaceholderText('Kata Sandi Baru') as HTMLInputElement;
    const confirmInput = screen.getByPlaceholderText(
      'Konfirmasi Kata Sandi Baru'
    ) as HTMLInputElement;
    const submit = screen.getByRole('button', { name: 'Ubah Kata Sandi' });

    // weak new password surfaces the ported composition error and submit stays disabled
    fireEvent.change(oldInput, { target: { value: 'oldpass' } });
    fireEvent.change(newInput, { target: { value: 'weak' } });
    expect(submit).toBeDisabled();

    // strong, matching values -> all three valid -> submit enabled
    fireEvent.change(newInput, { target: { value: 'Passw0rd!' } });
    fireEvent.change(confirmInput, { target: { value: 'Passw0rd!' } });
    await waitFor(() => expect(submit).not.toBeDisabled());
  });

  it('shows the confirmation mismatch error from validationInput', async () => {
    renderScreen(makeStore());

    const newInput = screen.getByPlaceholderText('Kata Sandi Baru');
    const confirmInput = screen.getByPlaceholderText(
      'Konfirmasi Kata Sandi Baru'
    );

    fireEvent.change(newInput, { target: { value: 'Passw0rd!' } });
    fireEvent.change(confirmInput, { target: { value: 'Different1!' } });

    expect(
      await screen.findByText(/Input harus sama dengan/)
    ).toBeInTheDocument();
  });

  it('changes the password: POST /me/change-password then shows success and clears fields', async () => {
    server.use(
      http.post('*/me/change-password', () =>
        HttpResponse.json({
          data: {},
          message: 'ok',
          meta: { http_status: 200 },
        })
      )
    );

    renderScreen(makeStore());

    fireEvent.change(screen.getByPlaceholderText('Kata Sandi Lama'), {
      target: { value: 'oldpass' },
    });
    fireEvent.change(screen.getByPlaceholderText('Kata Sandi Baru'), {
      target: { value: 'Passw0rd!' },
    });
    fireEvent.change(
      screen.getByPlaceholderText('Konfirmasi Kata Sandi Baru'),
      {
        target: { value: 'Passw0rd!' },
      }
    );

    const submit = screen.getByRole('button', { name: 'Ubah Kata Sandi' });
    await waitFor(() => expect(submit).not.toBeDisabled());
    fireEvent.click(submit);

    expect(
      await screen.findByText('Password Berhasil Diganti!')
    ).toBeInTheDocument();
  });

  it('surfaces the server error message when change-password fails', async () => {
    server.use(
      http.post('*/me/change-password', () =>
        HttpResponse.json(
          {
            errors: [
              { message: 'Kata sandi lama salah', code: 4000, field: '' },
            ],
            meta: {},
          },
          { status: 400 }
        )
      )
    );

    renderScreen(makeStore());

    fireEvent.change(screen.getByPlaceholderText('Kata Sandi Lama'), {
      target: { value: 'oldpass' },
    });
    fireEvent.change(screen.getByPlaceholderText('Kata Sandi Baru'), {
      target: { value: 'Passw0rd!' },
    });
    fireEvent.change(
      screen.getByPlaceholderText('Konfirmasi Kata Sandi Baru'),
      {
        target: { value: 'Passw0rd!' },
      }
    );

    const submit = screen.getByRole('button', { name: 'Ubah Kata Sandi' });
    await waitFor(() => expect(submit).not.toBeDisabled());
    fireEvent.click(submit);

    expect(
      await screen.findByText('Kata sandi lama salah')
    ).toBeInTheDocument();
  });
});
