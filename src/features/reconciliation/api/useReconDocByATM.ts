import { useMutation, useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReconDocByATMParams {
  date: string;
  atmId: string | null;
  sourceType: string;
  sourceType2: string;
  page: number;
  limit: number;
  sort: string;
  filter: string;
}

export interface ReconMeta {
  total: number;
  limit: number;
  page: number;
  pagination: number;
}

export interface ReconDocByATMResult {
  transactions: any[];
  meta: ReconMeta;
}

const emptyMeta: ReconMeta = { total: 0, limit: 10, page: 1, pagination: 0 };

const fetchReconDocByATM = async (
  params: ReconDocByATMParams
): Promise<ReconDocByATMResult> => {
  const { date, atmId, sourceType, sourceType2, page, limit, sort, filter } =
    params;
  const query = `?date=${date}&atm_id=${atmId}&main_document=${sourceType.toUpperCase()}&second_document=${sourceType2.toUpperCase()}&limit=${limit}&page=${page}&sort=${sort}&type=${filter}`;
  const response = await http.get(`/reconciliation/day/atm${query}`);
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

export const useReconDocByATM = (params: ReconDocByATMParams) => {
  const query = useQuery({
    queryKey: ['reconciliation', 'by-atm', params],
    queryFn: () => fetchReconDocByATM(params),
    enabled: !!params.atmId,
  });

  return {
    ...query,
    data: query.data ?? { transactions: [], meta: emptyMeta },
  };
};

export const useReconDetail = () => {
  return useMutation<any, Error, { fileId: string; source: string }>({
    mutationFn: async ({ fileId, source }) => {
      const response = await http.get(
        `/reconciliation/${fileId}?source=${source.toUpperCase()}`
      );
      return response.data.data;
    },
  });
};

export interface CheckReconVariables {
  transactionId: string;
  headerCoreStatementId: string;
  atmId: string;
  isCheckedFlag: boolean;
}

export const useCheckRecon = () => {
  return useMutation<any, Error, CheckReconVariables>({
    mutationFn: async ({
      transactionId,
      headerCoreStatementId,
      atmId,
      isCheckedFlag,
    }) => {
      const response = await http.put(`/reconciliation/day/atm`, {
        transaction_id: transactionId,
        header_core_statement_id: headerCoreStatementId,
        atm_id: atmId,
        is_checked_flag: isCheckedFlag,
      });
      return response.data;
    },
  });
};
