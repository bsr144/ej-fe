import { useMutation } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';
import type { AtmOption } from './atmOption';

export interface StatementMutationResult {
  meta: number;
  file?: string;
  message: string;
}

export interface UploadCoreVariables {
  file: File | null;
  isSyariah: boolean;
}

export interface UploadSwitchingVariables {
  file: File | null;
  startDate: string;
  endDate: string;
}

export interface DownloadStatementVariables {
  type: string;
  atm: AtmOption | null;
  tanggal: string;
  isSyariah?: boolean;
  override?: boolean;
}

// POST /core-statement/upload as multipart/form-data (fields file/is_syariah) —
// preserved verbatim from the uploadCoreStatement thunk.
export const useUploadCoreStatement = () => {
  return useMutation<StatementMutationResult, Error, UploadCoreVariables>({
    mutationFn: async ({ file, isSyariah }) => {
      try {
        const formData = new FormData();
        formData.append('file', file as Blob);
        formData.append('is_syariah', String(isSyariah));

        const response = await http.post(
          `/core-statement/upload`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        return {
          meta: response.data.meta.http_status,
          file: response.data.data.file_url,
          message: 'Unggah Core Statement Berhasil!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

// POST /switching-statement/upload as multipart/form-data (fields
// file/start_date/end_date) — preserved verbatim from the uploadSwitchingStatement thunk.
export const useUploadSwitchingStatement = () => {
  return useMutation<StatementMutationResult, Error, UploadSwitchingVariables>({
    mutationFn: async ({ file, startDate, endDate }) => {
      try {
        const formData = new FormData();
        formData.append('file', file as Blob);
        formData.append('start_date', startDate);
        formData.append('end_date', endDate);

        const response = await http.post(
          `/switching-statement/upload`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        return {
          meta: response.data.meta.http_status,
          file: response.data.data.file_url,
          message: 'Unggah Switching Statement Berhasil!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

// POST /agregator-statement as application/json — preserved verbatim from the
// downloadStatement thunk, including the per-type param shape and the 'Params tidak
// valid' guard. The screen keys its override flow off the surfaced error message.
export const useDownloadStatement = () => {
  return useMutation<StatementMutationResult, Error, DownloadStatementVariables>({
    mutationFn: async (data) => {
      try {
        let params: Record<string, any> = {};
        if (data?.type === 'core') {
          params.type_statement = data?.type;
          params.tanggal = data?.tanggal;
          params.is_syariah = data?.isSyariah;
          params.no_rekening = data?.atm?.account_no;
          params.override = data?.override;
        } else if (data?.type === 'switching') {
          params.type_statement = data?.type;
          params.tanggal = data?.tanggal;
          params.id_mesin = data?.atm?.value;
          params.override = data?.override;
        } else {
          throw new Error('Params tidak valid');
        }

        const response = await http.post(`/agregator-statement`, params, {
          headers: { 'Content-Type': 'application/json' },
        });
        return {
          meta: response.data.meta.http_status,
          message: 'Ambil data Statement Berhasil!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
