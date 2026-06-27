import { useMutation } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';
import { MutationResult } from './useReplenishmentActions';

export interface CreateReplenishmentVariables {
  atmId: string;
  datetime: string;
  balance: any;
  catridges: any[];
}

export const useCreateReplenishment = () => {
  return useMutation<MutationResult, Error, CreateReplenishmentVariables>({
    mutationFn: async ({ atmId, datetime, balance, catridges }) => {
      try {
        const response = await http.post(`/replenishments`, {
          atm_id: atmId,
          replenishment_datetime: datetime,
          replenishment_balance: balance,
          replenishment_cartridges: catridges,
        });
        return {
          meta: response.data.meta.http_status,
          message: 'Inisiasi Isi Ulang Berhasil!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
