import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReplenishmentCategoryParams {
  page: number;
  limit: number;
  keyword: string;
  sort: string;
  category: string;
  month: string;
  year: string;
  branchId: string;
}

export interface ReplenishmentCategoryMeta {
  pagination: number;
  total: number;
  limit: number;
  page: number;
}

export interface ReplenishmentCategoryResult {
  data: any[];
  meta: ReplenishmentCategoryMeta;
}

const emptyResult: ReplenishmentCategoryResult = {
  data: [],
  meta: { pagination: 1, total: 0, limit: 10, page: 1 },
};

const fetchReplenishmentCategory = async (
  params: ReplenishmentCategoryParams
): Promise<ReplenishmentCategoryResult> => {
  const { page, limit, keyword, sort, category, month, year, branchId } = params;
  let query = `?offset=0&page=${page}&limit=${limit}&keyword=${keyword}&sort=${sort}&branch_ids=${branchId}`;
  if (category) {
    query += `&category=${category}`;
  }
  if (month) {
    query += `&month=${month}`;
  }
  if (year) {
    query += `&year=${year}`;
  }
  try {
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
  } catch (error) {
    return emptyResult;
  }
};

export const useReplenishmentCategoryList = (
  params: ReplenishmentCategoryParams
) => {
  const query = useQuery({
    queryKey: ['dashboard', 'replenishment-category', params],
    queryFn: () => fetchReplenishmentCategory(params),
  });

  return { ...query, data: query.data ?? emptyResult };
};
