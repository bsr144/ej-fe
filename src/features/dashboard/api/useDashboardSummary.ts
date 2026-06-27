import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface DashboardSummary {
  atm: number;
  iniasiUlang: number;
  rekonsiliasi: number;
  selisih: number;
  inactiveAtm: number;
}

const emptySummary: DashboardSummary = {
  atm: 0,
  iniasiUlang: 0,
  rekonsiliasi: 0,
  selisih: 0,
  inactiveAtm: 0,
};

const extractErrorMessage = (error: any): string => {
  if (error?.response) {
    if (error.response.data?.errors) {
      return error.response.data.errors[0].message;
    }
    return 'Internal Server Error';
  }
  return error?.message ?? 'Internal Server Error';
};

const fetchDashboardSummary = async (
  branchId: string | undefined
): Promise<DashboardSummary> => {
  if (!branchId) {
    return emptySummary;
  }
  let response;
  try {
    response = await http.get(`/dashboard?branch_ids=${branchId}`);
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
  const data = response.data.data as {
    total_atm: number;
    total_initiation_replenishment: number;
    total_reconciliation_replenishment: number;
    total_different_replenishment: number;
    total_inactive_atm: number;
  };
  return {
    atm: data.total_atm,
    iniasiUlang: data.total_initiation_replenishment,
    rekonsiliasi: data.total_reconciliation_replenishment,
    selisih: data.total_different_replenishment,
    inactiveAtm: data.total_inactive_atm,
  };
};

export const useDashboardSummary = (branchId: string | undefined) => {
  const query = useQuery({
    queryKey: ['dashboard', 'summary', branchId],
    queryFn: () => fetchDashboardSummary(branchId),
  });

  return { ...query, data: query.data ?? emptySummary };
};
