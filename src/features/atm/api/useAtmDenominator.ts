import { useMutation } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';

export interface AtmDenominatorEnvelope {
  data?: {
    atm_denominator_id?: number;
    denominator_value_1?: number;
    denominator_value_2?: number;
    denominator_value_3?: number;
    denominator_value_4?: number;
  };
  meta?: any;
  message?: string;
}

export interface DenominatorValues {
  atmId: string;
  type1: any;
  type2: any;
  type3: any;
  type4: any;
}

export const useFindAtmDenominator = () => {
  return useMutation<AtmDenominatorEnvelope, Error, string>({
    mutationFn: async (atmAtm) => {
      try {
        const response = await http.get(`/atm/${atmAtm}/atm-denominator`);
        return response?.data;
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useCreateAtmDenominator = () => {
  return useMutation<
    { meta: number; message: string },
    Error,
    DenominatorValues
  >({
    mutationFn: async (variables) => {
      try {
        const response = await http.post(`/atm-denominators`, {
          atm_id: variables.atmId,
          denominator_value_1: parseInt(variables.type1),
          denominator_value_2: parseInt(variables.type2),
          denominator_value_3: parseInt(variables.type3),
          denominator_value_4: parseInt(variables.type4),
        });
        return {
          meta: response.data.meta.http_status,
          message: 'ATM Berhasil Ditambahkan!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useEditAtmDenominator = () => {
  return useMutation<
    { meta: number; message: string },
    Error,
    DenominatorValues & { denominatorId: any }
  >({
    mutationFn: async (variables) => {
      try {
        const response = await http.put(
          `/atm-denominators/${variables.denominatorId}`,
          {
            atm_id: variables.atmId,
            denominator_value_1: parseInt(variables.type1),
            denominator_value_2: parseInt(variables.type2),
            denominator_value_3: parseInt(variables.type3),
            denominator_value_4: parseInt(variables.type4),
          }
        );
        return {
          meta: response.data.meta.http_status,
          message: 'ATM Berhasil Disimpan!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
