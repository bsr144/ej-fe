import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { http, HttpResponse } from 'msw';

import { server } from '../../../test/msw/server';
import UnggahStatement from '../pages/UnggahStatement';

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
  auth: {
    token: 'tkn',
    profile: {
      roleId: 2,
      features: [
        { name: 'FEATURE_IMPORT_STATEMENT', is_allow: true },
        { name: 'FEATURE_INTEGRATE_STATEMENT_BY_API', is_allow: true },
      ],
    },
  },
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
          <UnggahStatement />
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

// the dropzone file <input type=file> (hidden) — set a file through it
const attachFile = () => {
  const input = document.querySelector(
    'input.dropzone-input'
  ) as HTMLInputElement;
  const file = new File(['col-a,col-b'], 'switching.csv', { type: 'text/csv' });
  fireEvent.change(input, { target: { files: [file] } });
};

const setSwitchingDateRange = async () => {
  // switching mode uses a RANGE datepicker (the first custom date input on the
  // page). The custom input is a clickable div, not an <input> — open the
  // calendar and click a start + end day in the current month.
  const trigger = document.querySelectorAll('.custom-input-date-picker')[0] as Element;
  fireEvent.click(trigger);
  await waitFor(() =>
    expect(document.querySelector('.react-datepicker__day')).toBeTruthy()
  );
  const pickable = () =>
    document.querySelectorAll(
      '.react-datepicker__day:not(.react-datepicker__day--outside-month):not(.react-datepicker__day--disabled)'
    );
  fireEvent.click(pickable()[0]); // start
  const days = pickable(); // re-query (range mode keeps the calendar open)
  fireEvent.click(days[Math.min(7, days.length - 1)]); // end
};

describe('UnggahStatement', () => {
  it('renders both gated sections from profile.features', async () => {
    seedAtmList();
    renderScreen();

    expect(screen.getByText('Unggah Statement')).toBeInTheDocument();
    expect(screen.getByText('Ambil Data Statement')).toBeInTheDocument();
    // upload submit starts disabled (no date range yet)
    expect(screen.getByRole('button', { name: 'Unggah' })).toBeDisabled();
  });

  it('uploads a switching statement: POST /switching-statement/upload multipart, success alert', async () => {
    seedAtmList();
    let contentType = '';
    server.use(
      http.post('*/switching-statement/upload', ({ request }) => {
        contentType = request.headers.get('content-type') ?? '';
        return HttpResponse.json({
          data: { file_url: 'http://x/f.csv' },
          message: 'ok',
          meta: { http_status: 200 },
        });
      })
    );

    renderScreen();
    await setSwitchingDateRange();
    attachFile();

    const uploadBtn = screen.getByRole('button', { name: 'Unggah' });
    await waitFor(() => expect(uploadBtn).not.toBeDisabled());
    fireEvent.click(uploadBtn);

    expect(
      await screen.findByText('Unggah Switching Statement Berhasil!')
    ).toBeInTheDocument();
    // multipart parity
    expect(contentType).toContain('multipart/form-data');
  });

  it('surfaces the server error message on a failed switching upload', async () => {
    seedAtmList();
    server.use(
      http.post('*/switching-statement/upload', () =>
        HttpResponse.json(
          { errors: [{ message: 'Format tidak valid', code: 4000, field: '' }], meta: {} },
          { status: 400 }
        )
      )
    );

    renderScreen();
    await setSwitchingDateRange();
    attachFile();

    const uploadBtn = screen.getByRole('button', { name: 'Unggah' });
    await waitFor(() => expect(uploadBtn).not.toBeDisabled());
    fireEvent.click(uploadBtn);

    expect(
      await screen.findByText('Format tidak valid')
    ).toBeInTheDocument();
  });

  it('downloads a statement: POST /agregator-statement, success alert', async () => {
    seedAtmList();
    let body: any = null;
    server.use(
      http.post('*/agregator-statement', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({
          data: {},
          message: 'ok',
          meta: { http_status: 200 },
        });
      })
    );

    renderScreen();

    // pick the ATM in the download section
    const combo = await screen.findByPlaceholderText('Pilih ATM');
    fireEvent.mouseDown(combo);
    fireEvent.change(combo, { target: { value: 'SDM-01' } });
    fireEvent.click(await screen.findByText('SDM-01 - ATM Sudirman'));

    // the download section uses a single-date picker (the last custom date input
    // on the page); open it and pick "today"
    const dlTriggers = document.querySelectorAll('.custom-input-date-picker');
    fireEvent.click(dlTriggers[dlTriggers.length - 1]);
    const today = await waitFor(() => {
      const el = document.querySelector('.react-datepicker__day--today');
      if (!el) throw new Error('download datepicker calendar not open');
      return el;
    });
    fireEvent.click(today);

    const downloadBtn = screen.getByRole('button', { name: 'Ambil Data' });
    await waitFor(() => expect(downloadBtn).not.toBeDisabled());
    fireEvent.click(downloadBtn);

    expect(await screen.findByText('Sukses')).toBeInTheDocument();
    // switching params parity: type_statement + id_mesin from atm.value
    expect(body.type_statement).toBe('switching');
    expect(body.id_mesin).toBe('SDM-01');
  });
});
