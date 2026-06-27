import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReconDocByDateParams {
  date: string;
  branchId: string;
  atmLabel: string;
}

const fetchReconDocByDate = async (
  params: ReconDocByDateParams
): Promise<any[]> => {
  const { date, branchId, atmLabel } = params;
  const query = `?date=${date}&branch_ids=${branchId}&atm_label=${atmLabel}`;
  const response = await http.get(`/reconciliation/day${query}`);
  return (response.data.data as any[]) ?? [];
};

export const useReconDocByDate = (params: ReconDocByDateParams) => {
  const query = useQuery({
    queryKey: ['reconciliation', 'by-date', params],
    queryFn: () => fetchReconDocByDate(params),
    enabled: !!params.date,
  });

  return { ...query, data: query.data ?? [] };
};
