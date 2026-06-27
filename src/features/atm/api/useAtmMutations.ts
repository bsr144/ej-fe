import { useMutation } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';

interface Branch {
  value: string;
  name?: string;
}

export interface CreateAtmVariables {
  name: string;
  location: string;
  description: string;
  merk: string;
  norek: string;
  key: string;
  label: string;
  branch: Branch;
}

export interface EditAtmVariables extends CreateAtmVariables {
  id: string;
}

export const useCreateAtm = () => {
  return useMutation<
    { id: string; meta: number; message: string },
    Error,
    CreateAtmVariables
  >({
    mutationFn: async (variables) => {
      try {
        const response = await http.post(`/atm`, {
          name: variables.name,
          location: variables.location,
          description: variables.description,
          merk: variables.merk,
          account_no: variables.norek,
          atm_label: variables.label,
          atm_key: variables.key,
          branch_id: variables.branch.value,
        });
        return {
          id: response.data.data.id,
          meta: response.data.meta.http_status,
          message: 'ATM Berhasil Ditambahkan!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useEditAtm = () => {
  return useMutation<{ meta: number; message: string }, Error, EditAtmVariables>(
    {
      mutationFn: async (variables) => {
        try {
          const response = await http.put(`/atm/${variables.id}`, {
            name: variables.name,
            location: variables.location,
            description: variables.description,
            merk: variables.merk,
            account_no: variables.norek,
            atm_label: variables.label,
            atm_key: variables.key,
            branch_id: variables.branch.value,
          });
          return {
            meta: response.data.meta.http_status,
            message: 'ATM Berhasil Disimpan!',
          };
        } catch (error) {
          throw new Error(extractErrorMessage(error));
        }
      },
    }
  );
};
