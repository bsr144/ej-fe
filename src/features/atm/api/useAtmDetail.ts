import { useMutation, useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';

export interface AtmDetailResult {
  meta: number;
  data: any;
}

const fetchAtmDetail = async (id: string): Promise<AtmDetailResult> => {
  try {
    const response = await http.get(`/atm/${id}`);
    const body = response.data as { meta: { http_status: number }; data: any };
    return { meta: body.meta.http_status, data: body.data };
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const useAtmDetail = (id: string) => {
  return useQuery({
    queryKey: ['atm', 'detail', id],
    queryFn: () => fetchAtmDetail(id),
    enabled: !!id,
  });
};

export const useDeleteAtm = () => {
  return useMutation<{ meta: number; message: string }, Error, string>({
    mutationFn: async (id) => {
      try {
        const response = await http.delete(`/atm/${id}`);
        return {
          meta: response.data.meta.http_status,
          message: 'ATM Berhasil Dihapus!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
