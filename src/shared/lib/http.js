import axios from 'axios';

import { store } from '../../redux/index';
import { logout } from '../../redux/actions/auth';

const isAbsoluteUrl = (url) => /^https?:\/\//i.test(url || '');

const http = axios.create();

http.interceptors.request.use((config) => {
  const state = store.getState();

  if (!isAbsoluteUrl(config.url) && !config.baseURL) {
    config.baseURL = state.config.url;
  }

  const token = state.auth.token;
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = 'Bearer ' + token;
  }

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const code = error?.response?.data?.errors?.[0]?.code;
    if (code === 1009) {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  }
);

export default http;
