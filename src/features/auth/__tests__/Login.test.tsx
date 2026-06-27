import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore, combineReducers, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import authReducer from '../../../redux/reducers/auth';
import Login from '../pages/Login';

const configReducer = (state = { url: 'http://test' }) => state;

const makeStore = () =>
  createStore(
    combineReducers({ auth: authReducer, config: configReducer }),
    applyMiddleware(thunk)
  );

const renderLogin = (store: ReturnType<typeof makeStore>) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path='/login' element={<Login />} />
            <Route path='/dashboard' element={<div>Dashboard Landing</div>} />
            <Route
              path='/configuration'
              element={<div>Configuration Landing</div>}
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

const loginSuccess = () =>
  HttpResponse.json({
    data: {
      access_token: 'tkn-123',
      user: { user_id: 'U1' },
    },
    message: 'ok',
    meta: {},
  });

const profileSuccess = () =>
  HttpResponse.json({
    data: {
      user_id: 'U1',
      email: 'admin@bank.test',
      name: 'Admin',
      phone: '0800',
      role: { role_id: 1, name: 'Operator' },
      display_picture_url: null,
      branches: [{ branch_id: 'B1' }],
      features: [],
    },
    message: 'ok',
    meta: {},
  });

describe('Login', () => {
  it('logs in: posts /auth/login, persists token+profile to the redux auth slice, navigates', async () => {
    server.use(
      http.post('*/auth/login', loginSuccess),
      http.get('*/me/profile', profileSuccess)
    );

    const store = makeStore();
    renderLogin(store);

    await userEvent.type(screen.getByPlaceholderText('Email'), 'admin@bank.test');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'secret');
    await userEvent.click(screen.getByText('Masuk'));

    // navigation to /dashboard (roleId !== 3)
    expect(await screen.findByText('Dashboard Landing')).toBeInTheDocument();

    // the same redux auth actions fired -> token + profile land in the persisted slice
    await waitFor(() => {
      const auth = (store.getState() as any).auth;
      expect(auth.token).toBe('tkn-123');
      expect(auth.userId).toBe('U1');
      expect(auth.isFirstLoggedIn).toBe(true);
      expect(auth.profile.email).toBe('admin@bank.test');
      expect(auth.profile.roleId).toBe(1);
      expect(auth.profile.branchId).toBe('B1');
    });
  });

  it('shows the server error message and does not authenticate on wrong credentials', async () => {
    server.use(
      http.post('*/auth/login', () =>
        HttpResponse.json(
          { errors: [{ message: 'Email atau password salah', code: 1001, field: '' }], meta: {} },
          { status: 401 }
        )
      )
    );

    const store = makeStore();
    renderLogin(store);

    await userEvent.type(screen.getByPlaceholderText('Email'), 'admin@bank.test');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'wrong');
    await userEvent.click(screen.getByText('Masuk'));

    expect(
      await screen.findByText('Email atau password salah')
    ).toBeInTheDocument();
    expect(screen.queryByText('Dashboard Landing')).not.toBeInTheDocument();
    expect((store.getState() as any).auth.token).toBeNull();
  });
});
