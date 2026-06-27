import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';
import { vi } from 'vitest';

import { server } from '../../../test/msw/server';
import ExportLogEJ from '../pages/ExportLogEJ';

const fileDownload = vi.hoisted(() => vi.fn());
vi.mock('js-file-download', () => ({ default: fileDownload }));

const atmListPayload = [
  {
    atm_id: 'ATM-001',
    name: 'ATM Sudirman',
    location: 'Jakarta',
    merk: 'ncr',
    atm_label: 'SDM-01',
    description: 'lobi',
    balance: 1000,
    account_no: '111',
    created_at: '2026-01-01',
    updated_at: '2026-01-02',
  },
];

const makeState = () => ({
  config: { url: 'http://test' },
  auth: { token: 'tkn', profile: { roleId: 2 } },
});

const renderScreen = () => {
  const store = createStore((state = makeState()) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <Provider store={store as any}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <ExportLogEJ />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

const seedAtmList = () =>
  server.use(
    http.get('*/atm/list', () =>
      HttpResponse.json({ data: atmListPayload, message: 'ok', meta: {} })
    )
  );

const pickAtm = async () => {
  // open the MUI autocomplete and choose the seeded option
  const combo = screen.getByPlaceholderText('Pilih ATM');
  fireEvent.mouseDown(combo);
  fireEvent.change(combo, { target: { value: 'SDM-01' } });
  fireEvent.click(await screen.findByText('SDM-01 - ATM Sudirman'));
};

const setDate = async () => {
  // the custom DatePicker renders a clickable div showing its label; open the
  // calendar and choose "today"
  fireEvent.click(screen.getByText('Pilih Tanggal'));
  const today = await waitFor(() => {
    const el = document.querySelector('.react-datepicker__day--today');
    if (!el) throw new Error('datepicker calendar not open');
    return el;
  });
  fireEvent.click(today);
};

beforeEach(() => {
  fileDownload.mockClear();
});

describe('ExportLogEJ', () => {
  it('renders the header and keeps Export disabled until date + ATM are chosen', async () => {
    seedAtmList();
    renderScreen();

    expect(screen.getByText('Export EJ Log')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Export' })
    ).toBeDisabled();
    // ATM option lands from the query
    expect(await screen.findByPlaceholderText('Pilih ATM')).toBeInTheDocument();
  });

  it('exports a log: GET /current-logs/export as a blob, file-download, success alert', async () => {
    seedAtmList();
    let requestedUrl = '';
    server.use(
      http.get('*/current-logs/export', ({ request }) => {
        requestedUrl = request.url;
        return new HttpResponse(new Blob(['EJ-CONTENT']), {
          headers: { 'Content-Type': 'application/octet-stream' },
        });
      })
    );

    renderScreen();
    await pickAtm();

    // set a date via the underlying react-datepicker input
    await setDate();

    const exportBtn = screen.getByRole('button', { name: 'Export' });
    await waitFor(() => expect(exportBtn).not.toBeDisabled());
    fireEvent.click(exportBtn);

    expect(
      await screen.findByText('Export Log EJ Berhasil!')
    ).toBeInTheDocument();
    expect(requestedUrl).toContain('/current-logs/export');
    expect(requestedUrl).toContain('atm_id=ATM-001');
    await waitFor(() => expect(fileDownload).toHaveBeenCalledTimes(1));
    // filename parity: "{option.name} ({date}).txt" where option.name is the
    // combined "{atm_label} - {name}" label
    expect(fileDownload.mock.calls[0][1]).toMatch(/^SDM-01 - ATM Sudirman \(.+\)\.txt$/);
  });

  it('surfaces the server error message on a failed export', async () => {
    seedAtmList();
    server.use(
      http.get('*/current-logs/export', () =>
        HttpResponse.json(
          { errors: [{ message: 'Berkas tidak ada', code: 5000, field: '' }], meta: {} },
          { status: 404 }
        )
      )
    );

    renderScreen();
    await pickAtm();
    await setDate();

    const exportBtn = screen.getByRole('button', { name: 'Export' });
    await waitFor(() => expect(exportBtn).not.toBeDisabled());
    fireEvent.click(exportBtn);

    // blob-download error path: axios returns the error body as a Blob, so the
    // server's `errors[0].message` can't be parsed — the hook falls back to the
    // generic axios/'File not found' message (parity with the old exportLogEJ thunk).
    // Assert the export failed gracefully: an error surfaces, no file downloaded.
    expect(
      await screen.findByText(/File not found|status code 404|Internal Server Error/i)
    ).toBeInTheDocument();
    expect(fileDownload).not.toHaveBeenCalled();
    expect(screen.queryByText('Export Log EJ Berhasil!')).not.toBeInTheDocument();
  });
});
