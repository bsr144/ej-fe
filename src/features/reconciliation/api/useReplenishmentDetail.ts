import { useMutation, useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReplenishmentDetailResult {
  meta: number;
  data: any;
}

const fetchReplenishmentDetail = async (
  id: string
): Promise<ReplenishmentDetailResult> => {
  const response = await http.get(`/replenishments/${id}`);
  const body = response.data as { meta: { http_status: number }; data: any };
  return { meta: body.meta.http_status, data: body.data };
};

export const useReplenishmentDetail = (id: string) => {
  return useQuery({
    queryKey: ['reconciliation', 'replenishment', id],
    queryFn: () => fetchReplenishmentDetail(id),
    enabled: !!id,
  });
};

export const useApproveReconciliation = () => {
  return useMutation<{ meta: number; message: string }, Error, string>({
    mutationFn: async (id) => {
      const response = await http.put(
        `/replenishments/${id}/approve-reconciliation`,
        {}
      );
      return {
        meta: response.data.meta.http_status,
        message: 'Rekonsiliasi Berhasil Disetujui!',
      };
    },
  });
};

export const useMarkDoneReplenishment = () => {
  return useMutation<{ meta: number; message: string }, Error, string>({
    mutationFn: async (id) => {
      const response = await http.put(`/replenishments/${id}/done`, {});
      return {
        meta: response.data.meta.http_status,
        message: 'Rekonsiliasi Selesai!',
      };
    },
  });
};
