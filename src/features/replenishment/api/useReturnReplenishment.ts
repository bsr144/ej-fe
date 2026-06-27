import { useMutation } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';
import { MutationResult } from './useReplenishmentActions';

const uploadFile = async (file: any): Promise<string> => {
  const formData = new FormData();
  formData.append('image', file);
  const response = await http.post(`/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.data.data.image_url;
};

export interface ReturnReplenishmentVariables {
  replenishmentId: string;
  total: any;
  fotoBukti: any;
  fotoKerja: any;
  catridges: any[];
}

export const useReturnReplenishment = () => {
  return useMutation<MutationResult, Error, ReturnReplenishmentVariables>({
    mutationFn: async ({
      replenishmentId,
      total,
      fotoBukti,
      fotoKerja,
      catridges,
    }) => {
      try {
        const imageBukti = await uploadFile(fotoBukti);
        const imageKerja = await uploadFile(fotoKerja);

        const response = await http.post(`/replenishments/return`, {
          replenishment_id: replenishmentId,
          total: total,
          bukti_foto_layar_image_url: imageBukti,
          surat_kerja_image_url: imageKerja,
          replenishment_cartridges: catridges,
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
