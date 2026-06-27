import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { formatRequestDateOnly } from '../../../helpers/functionFormat';

export interface MonitoringDayParams {
  limit: number;
  page: number;
  sort: string;
  date: Date;
  search: string;
  branchId: string;
}

export interface MonitoringAtm {
  atm_name: string;
  total_missmatch: number;
  total_checked_missmatch: number;
}

export interface MonitoringMeta {
  total: number;
  limit: number;
  page: number;
}

export interface MonitoringDayResult {
  data: {
    amount_missmatch: number;
    total_missmatch: number;
    atm_list: MonitoringAtm[];
    total?: number;
  };
  meta: MonitoringMeta;
}

const emptyResult: MonitoringDayResult = {
  data: { amount_missmatch: 0, total_missmatch: 0, atm_list: [] },
  meta: { total: 0, limit: 10, page: 1 },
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

const fetchMonitoringDay = async (
  params: MonitoringDayParams
): Promise<MonitoringDayResult> => {
  const { limit, page, sort, date, search, branchId } = params;
  const query = `?limit=${limit}&p=${page}&sort=${sort}&date=${formatRequestDateOnly(
    date
  )}&search=${search}&branch_ids=${branchId}`;
  let response;
  try {
    response = await http.get(`/monitoring/reconciliation/day${query}`);
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
  return response.data as MonitoringDayResult;
};

export const useMonitoringDay = (params: MonitoringDayParams) => {
  const query = useQuery({
    queryKey: ['monitoring', 'day', params],
    queryFn: () => fetchMonitoringDay(params),
  });

  return { ...query, data: query.data ?? emptyResult };
};
