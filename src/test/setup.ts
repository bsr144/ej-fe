import '@testing-library/jest-dom';
import { server } from './msw/server';

// beforeAll / afterEach / afterAll are global via vitest config `globals: true`.
beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
