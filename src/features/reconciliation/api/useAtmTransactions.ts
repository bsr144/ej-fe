import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface AtmTransactionsParams {
  atmId: string | null;
  sourceType: string;
  date: string;
}

const fetchAtmTransactions = async (
  params: AtmTransactionsParams
): Promise<any[]> => {
  const { atmId, sourceType, date } = params;
  const query = `?atm_id=${atmId}&source_type=${sourceType.toLocaleUpperCase()}&date=${date}`;
  const response = await http.get(`/atm-transactions${query}`);
  return (response.data.data as any[]) ?? [];
};

export const useAtmTransactions = (params: AtmTransactionsParams) => {
  const query = useQuery({
    queryKey: ['reconciliation', 'atm-transactions', params],
    queryFn: () => fetchAtmTransactions(params),
    enabled: !!params.atmId,
  });

  return { ...query, data: query.data ?? [] };
};
