import { useMutation } from '@tanstack/react-query';
import FileDownload from 'js-file-download';
import http from '../../../shared/lib/http';
import { formatRequestDateOnly } from '../../../helpers/functionFormat';
import { extractErrorMessage } from './errorMessage';
import type { AtmOption } from './atmOption';

export interface LogEjMutationResult {
  meta: number;
  file?: string;
  message: string;
}

export interface ExportLogEjVariables {
  date: Date | null;
  atm: AtmOption | null;
}

export interface UploadLogEjVariables {
  file: File | null;
  atm: AtmOption | null;
}

// GET /current-logs/export?atm_id=&date= as a blob, then js-file-download with the
// "{name} ({date}).txt" filename — preserved verbatim from the exportLogEJ thunk.
// On error the thunk defaulted the message to 'File not found'.
export const useExportLogEJ = () => {
  return useMutation<LogEjMutationResult, Error, ExportLogEjVariables>({
    mutationFn: async ({ date, atm }) => {
      try {
        const response = await http.get(
          `/current-logs/export?atm_id=${atm?.id}&date=${formatRequestDateOnly(
            date
          )}`,
          { responseType: 'blob' }
        );
        FileDownload(
          response.data,
          `${atm?.name} (${formatRequestDateOnly(date)}).txt`
        );
        return {
          meta: 200,
          message: 'Export Log EJ Berhasil!',
        };
      } catch (error: any) {
        if (error?.response?.data?.errors) {
          throw new Error(error.response.data.errors[0].message);
        }
        throw new Error(error?.message ?? 'File not found');
      }
    },
  });
};

// POST /atm-transactions/parse as multipart/form-data (fields file/engine/atm_id),
// preserved verbatim from the uploadLogEJ thunk including the body-level errors[] check.
export const useUploadLogEJ = () => {
  return useMutation<LogEjMutationResult, Error, UploadLogEjVariables>({
    mutationFn: async ({ file, atm }) => {
      try {
        const formData = new FormData();
        formData.append('file', file as Blob);
        formData.append('engine', atm?.merk ?? '');
        formData.append('atm_id', String(atm?.id ?? ''));

        const response = await http.post(
          `/atm-transactions/parse`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );

        if (response?.data?.errors?.length > 0) {
          throw new Error(response?.data?.errors[0]?.message);
        }
        return {
          meta: 200,
          file: '',
          message: 'Unggah Log EJ Berhasil!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
