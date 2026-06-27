import { useMutation } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import http from '../../../shared/lib/http';
import { getProfile } from '../../../redux/actions/auth';
import { extractErrorMessage } from './errorMessage';

export interface FeatureMutationResult {
  meta: number;
  message: string;
}

// PUT /com-env-settings/{key} then re-fetch the profile so state.auth.profile.features
// reflects the new is_allow flags (the old setImport/setIntegrate thunks did the same:
// on success they dispatched getProfile). 1009/Bearer is centralized in shared/lib/http.
const putFeature = async (
  key: string,
  value: boolean,
  dispatch: any
): Promise<FeatureMutationResult> => {
  try {
    const response = await http.put(`/com-env-settings/${key}`, {
      env_value: value.toString(),
    });
    if (response) {
      await dispatch(getProfile() as any);
    }
    return {
      meta: response.data.meta.http_status,
      message: response.data.meta.message,
    };
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const useSetImportFeature = () => {
  const dispatch = useDispatch();
  return useMutation<FeatureMutationResult, Error, boolean>({
    mutationFn: (value) =>
      putFeature('FEATURE_IMPORT_STATEMENT', value, dispatch),
  });
};

export const useSetIntegrateFeature = () => {
  const dispatch = useDispatch();
  return useMutation<FeatureMutationResult, Error, boolean>({
    mutationFn: (value) =>
      putFeature('FEATURE_INTEGRATE_STATEMENT_BY_API', value, dispatch),
  });
};
