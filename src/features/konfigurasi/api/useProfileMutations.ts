import { useMutation } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { changeProfile, changePassword } from '../../../redux/actions/auth';

export interface ProfileMutationResult {
  meta: number;
  message: string;
}

export interface ChangeProfileVariables {
  name: string;
  email: string;
  phone: string;
}

export interface ChangePasswordVariables {
  oldPassword: string;
  password: string;
  confirmPassword: string;
}

// Profile/credential state lives in the persisted Redux auth slice. These mutations call the
// SAME changeProfile (PUT /me/profile) and changePassword (POST /me/change-password) thunks the
// old InformasiAkun used, so setProfile still updates state.auth.profile on success. TanStack
// Query owns only the request lifecycle, never the auth state.
export const useChangeProfile = () => {
  const dispatch = useDispatch();
  return useMutation<ProfileMutationResult, Error, ChangeProfileVariables>({
    mutationFn: (variables) =>
      dispatch(
        changeProfile(
          variables.name,
          variables.email,
          variables.phone
        ) as any
      ) as unknown as Promise<ProfileMutationResult>,
  });
};

export const useChangePassword = () => {
  const dispatch = useDispatch();
  return useMutation<ProfileMutationResult, Error, ChangePasswordVariables>({
    mutationFn: (variables) =>
      dispatch(
        changePassword(
          variables.oldPassword,
          variables.password,
          variables.confirmPassword
        ) as any
      ) as unknown as Promise<ProfileMutationResult>,
  });
};
