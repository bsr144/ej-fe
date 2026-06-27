import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReconMeta {
  total: number;
  limit: number;
  page: number;
  pagination: number;
}

export interface ReconFailedResult {
  transactions: any[];
  meta: ReconMeta;
}

export interface ReconFailedParams {
  date: string;
  atmId: string | null;
  withDatetime: boolean;
  page: number;
  limit: number;
  sort: string;
}

const emptyMeta: ReconMeta = { total: 0, limit: 10, page: 1, pagination: 0 };

const fetchReconFailed = async (
  params: ReconFailedParams
): Promise<ReconFailedResult> => {
  const { date, atmId, withDatetime, page, limit, sort } = params;
  const url = withDatetime
    ? `/reconciliation/atm/${atmId}?datetime=${date}&page=${page}&limit=${limit}&sort=desc`
    : `/reconciliation/day/atm?date=${date}&atm_id=${atmId}&accepted_transaction=false&page=${page}`;
  const response = await http.get(url);
  const body = response.data as {
    data: { transactions: any[] };
    meta: { total: number; limit: number; page: number };
  };
  return {
    transactions: body.data.transactions,
    meta: {
      ...body.meta,
      pagination: Math.ceil(body.meta.total / body.meta.limit),
    },
  };
};

export const useReconFailed = (params: ReconFailedParams) => {
  const query = useQuery({
    queryKey: ['reconciliation', 'failed', params],
    queryFn: () => fetchReconFailed(params),
    enabled: !!params.atmId,
  });

  return {
    ...query,
    data: query.data ?? { transactions: [], meta: emptyMeta },
  };
};
