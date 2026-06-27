import { render, screen } from '@testing-library/react';

interface SuccessEnvelope<T> {
  data: T;
  message: string;
  meta: Record<string, unknown>;
}

describe('test harness smoke', () => {
  it('renders a trivial component', () => {
    function Hello() {
      return <div>harness ready</div>;
    }
    render(<Hello />);
    expect(screen.getByText('harness ready')).toBeInTheDocument();
  });

  it('serves the success envelope via MSW', async () => {
    const res = await fetch('https://x/atms');
    const body = (await res.json()) as SuccessEnvelope<unknown[]>;
    expect(body.data).toEqual([]);
    expect(body.message).toBe('ok');
    expect(body.meta).toEqual({});
  });
});
