import { http, HttpResponse } from 'msw';

// Backend REST response envelope:
//   success: { data, message, meta }
//   error:   { errors: [{ message, code, field }], meta }
// Future screen tests copy this file's pattern (override per-test with server.use(...)).
export const handlers = [
  http.get('*/atms', () =>
    HttpResponse.json({ data: [], message: 'ok', meta: {} })
  ),
  http.get('*/me/profile', () =>
    HttpResponse.json({ data: null, message: 'ok', meta: {} })
  ),
];
