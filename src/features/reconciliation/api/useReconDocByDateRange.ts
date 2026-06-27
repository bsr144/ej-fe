import { useMutation } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReconDocByDateRangeVariables {
  startDate: string;
  endDate: string;
  branchId: string;
  atmLabel: string;
}

// The page sweeps the month in week-sized windows, accumulating across many calls,
// so this stays an imperative mutation rather than a single keyed query.
export const useReconDocByDateRange = () => {
  return useMutation<any, Error, ReconDocByDateRangeVariables>({
    mutationFn: async ({ startDate, endDate, branchId, atmLabel }) => {
      const query = `?start_date=${startDate}&end_date=${endDate}&branch_ids=${branchId}&atm_label=${atmLabel}`;
      const response = await http.get(`/reconciliation-v2${query}`);
      return response.data.data;
    },
  });
};
