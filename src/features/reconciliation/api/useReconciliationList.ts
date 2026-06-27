import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReconciliationListParams {
  page: number;
  limit: number;
  keyword: string;
  sort: string;
  branchId: string;
}

export interface ReconciliationMeta {
  pagination: number;
  total: number;
  limit: number;
  page: number;
}

export interface ReconciliationListResult {
  data: unknown[];
  meta: ReconciliationMeta;
}

const emptyMeta: ReconciliationMeta = { pagination: 1, total: 0, limit: 10, page: 1 };

const fetchReconciliationList = async (
  params: ReconciliationListParams
): Promise<ReconciliationListResult> => {
  const { page, limit, keyword, sort, branchId } = params;
  const query = `?offset=0&page=${page}&limit=${limit}&keyword=${keyword}&sort=${sort}&branch_ids=${branchId}&category=REKONSILIASI`;
  const response = await http.get(`/replenishments${query}`);
  const body = response.data as {
    data?: unknown[];
    meta: { total: number; limit: number; page: number };
  };
  return {
    data: body.data ?? [],
    meta: {
      pagination: Math.ceil(body.meta.total / body.meta.limit),
      total: body.meta.total,
      limit: body.meta.limit,
      page: body.meta.page,
    },
  };
};

export const useReconciliationList = (params: ReconciliationListParams) => {
  const query = useQuery({
    queryKey: ['reconciliation', 'list', params],
    queryFn: () => fetchReconciliationList(params),
  });

  return {
    ...query,
    data: query.data ?? { data: [], meta: emptyMeta },
  };
};
