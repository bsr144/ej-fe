import { useMutation } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';

export interface MutationResult {
  meta: number;
  message: string;
  data?: any;
}

export const useApproveReplenishment = () => {
  return useMutation<MutationResult, Error, string>({
    mutationFn: async (replenishmentId) => {
      try {
        const response = await http.post(`/replenishments/approve`, {
          replenishment_id: replenishmentId,
        });
        return {
          meta: response.data.meta.http_status,
          message: 'Persetujuan Berhasil!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useRejectReplenishment = () => {
  return useMutation<MutationResult, Error, string>({
    mutationFn: async (replenishmentId) => {
      try {
        const response = await http.put(`/replenishments/reject`, {
          replenishment_id: replenishmentId,
        });
        return {
          meta: response.data.meta.http_status,
          message: 'Berhasil Ditolak!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useMarkDoneReplenishment = () => {
  return useMutation<MutationResult, Error, string>({
    mutationFn: async (replenishmentId) => {
      try {
        const response = await http.put(
          `/replenishments/${replenishmentId}/done`,
          {}
        );
        return {
          meta: response.data.meta.http_status,
          message: 'Rekonsiliasi Selesai!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export interface AddNotesVariables {
  replenishmentId: string;
  notes: string;
}

export const useAddNotesReplenishment = () => {
  return useMutation<MutationResult, Error, AddNotesVariables>({
    mutationFn: async ({ replenishmentId, notes }) => {
      try {
        const response = await http.post(`/replenishments/notes`, {
          replenishment_id: replenishmentId,
          notes: notes,
        });
        return {
          meta: response.data.meta.http_status,
          message: 'Laporan Berhasil!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
