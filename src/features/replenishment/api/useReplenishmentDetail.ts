import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReplenishmentDetailResult {
  meta: number;
  data: any;
}

export const getReplenishmentDetail = async (
  id: string
): Promise<ReplenishmentDetailResult> => {
  const response = await http.get(`/replenishments/${id}`);
  const body = response.data as { meta: { http_status: number }; data: any };
  return { meta: body.meta.http_status, data: body.data };
};

export const useReplenishmentDetail = (id: string) => {
  return useQuery({
    queryKey: ['replenishment', 'detail', id],
    queryFn: () => getReplenishmentDetail(id),
    enabled: !!id,
  });
};
