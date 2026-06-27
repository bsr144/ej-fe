import { useMutation } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

const extractErrorMessage = (error: any): string => {
  if (error?.response) {
    if (error.response.data?.errors) {
      return error.response.data.errors[0].message;
    }
    return 'Internal Server Error';
  }
  return error?.message ?? 'Internal Server Error';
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
        const { keyword, sort, category, startDate, endDate, atmId } = variables;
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
