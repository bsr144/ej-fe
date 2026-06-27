import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface AtmListParams {
  page: number;
  limit: number;
  keyword: string;
  sort: string;
}

export interface AtmListMeta {
  pagination: number;
  total: number;
  limit: number;
  page: number;
}

export interface AtmListResult {
  atm: any[];
  meta: AtmListMeta;
}

const emptyMeta: AtmListMeta = { pagination: 1, total: 0, limit: 10, page: 1 };

const fetchAtmList = async (params: AtmListParams): Promise<AtmListResult> => {
  const { page, limit, keyword, sort } = params;
  const response = await http.get(
    `/atm?limit=${limit}&keyword=${keyword}&sort=${sort}&page=${page}&branch_ids=undefined&state=`
  );
  const body = response.data as {
    data: any[];
    meta: { total: number; limit: number; page: number };
  };
  const atm = body.data.map((item) => ({
    id: item.atm_id,
    name: item.name,
    location: item.location,
    merk: item.merk,
    atm_label: item.atm_label,
    description: item.description,
    saldo: item.balance,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  }));
  return {
    atm,
    meta: {
      pagination: Math.ceil(body.meta.total / body.meta.limit),
      total: body.meta.total,
      limit: body.meta.limit,
      page: body.meta.page,
    },
  };
};

export const useAtmList = (params: AtmListParams) => {
  const query = useQuery({
    queryKey: ['master', 'atm-list', params],
    queryFn: () => fetchAtmList(params),
  });
  return { ...query, data: query.data ?? { atm: [], meta: emptyMeta } };
};
