import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';

export interface ListMeta {
  pagination: number;
  total: number;
  limit: number;
  page: number;
}

export interface AuditListParams {
  page: number;
  limit: number;
  keyword: string;
  sort: string;
}

export interface AuditListResult {
  data: any[];
  meta: ListMeta;
}

const emptyMeta: ListMeta = { pagination: 1, total: 0, limit: 10, page: 1 };

const fetchAuditList = async (
  params: AuditListParams
): Promise<AuditListResult> => {
  const { page, limit, keyword, sort } = params;
  try {
    const response = await http.get(
      `/audit-trail?page=${page}&limit=${limit}&keyword=${keyword}&sort=${sort}`
    );
    const body = response.data as {
      data: any[];
      meta: { total: number; limit: number; page: number };
    };
    return {
      data: body.data,
      meta: {
        pagination: Math.ceil(body.meta.total / body.meta.limit),
        total: body.meta.total,
        limit: body.meta.limit,
        page: body.meta.page,
      },
    };
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const useAuditList = (params: AuditListParams) => {
  const query = useQuery({
    queryKey: ['konfigurasi', 'audit-list', params],
    queryFn: () => fetchAuditList(params),
  });
  return { ...query, data: query.data ?? { data: [], meta: emptyMeta } };
};
