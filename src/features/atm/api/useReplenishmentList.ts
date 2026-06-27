import { useMutation, useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';

export interface ReplenishmentListParams {
  page: number;
  limit: number;
  keyword: string;
  sort: string;
  atmId: string | null;
  branchId: string | null;
  enabled: boolean;
}

export interface ReplenishmentMeta {
  pagination: number;
  total: number;
  limit: number;
  page: number;
}

export interface ReplenishmentListResult {
  data: any[];
  meta: ReplenishmentMeta;
}

const emptyMeta: ReplenishmentMeta = {
  pagination: 1,
  total: 0,
  limit: 10,
  page: 1,
};

const fetchReplenishmentList = async (
  params: ReplenishmentListParams
): Promise<ReplenishmentListResult> => {
  const { page, limit, keyword, sort, atmId, branchId } = params;
  let query = `?offset=0&page=${page}&limit=${limit}&keyword=${keyword}&sort=${sort}&branch_ids=${branchId}`;
  if (atmId) {
    query += `&atm_id=${atmId}`;
  }
  const response = await http.get(`/replenishments${query}`);
  const body = response.data as {
    data?: any[];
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

export const useReplenishmentList = (params: ReplenishmentListParams) => {
  const query = useQuery({
    queryKey: ['atm', 'replenishment-list', params],
    queryFn: () => fetchReplenishmentList(params),
    enabled: params.enabled,
  });

  return {
    ...query,
    data: query.data ?? { data: [], meta: emptyMeta },
  };
};

export interface DownloadReplenishmentVariables {
  keyword: string;
  sort: string;
  category: string | null;
  startDate: string | null;
  endDate: string | null;
  atmId: string | null;
}

export const useDownloadReplenishment = () => {
  return useMutation<any, Error, DownloadReplenishmentVariables>({
    mutationFn: async (variables) => {
      try {
        const { keyword, sort, category, startDate, endDate, atmId } =
          variables;
        let params = `?keyword=${keyword}&sort=${sort}`;
        if (category) {
          params += `&category=${category}`;
        }
        if (startDate) {
          params += `&start_date=${startDate}`;
          if (endDate) {
            params += `&end_date=${endDate}`;
          } else {
            params += `&end_date=${startDate}`;
          }
        }
        if (atmId) {
          params += `&atm_id=${atmId}`;
        }
        const response = await http.get(`/replenishments/download-v2${params}`, {
          responseType: 'blob',
        });
        return response;
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
