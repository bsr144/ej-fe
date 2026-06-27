import { useMutation } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';

import { login } from '../../../redux/actions/auth';

export interface LoginVariables {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginProfile {
  userId: string;
  email: string;
  name: string;
  phone: string;
  roleId: number;
  role: string;
  photo: string;
  branches: unknown[];
  branchId: string;
  features: unknown;
}

// Auth state stays in Redux. This mutation calls the SAME POST /auth/login flow as the
// old `login` thunk (which fetches the profile, then dispatches authenticate/setProfile),
// so token/profile/isFirstLoggedIn land in the persisted `auth` slice exactly as before.
// TanStack Query owns only the request lifecycle (pending/error), never the auth state.
export const useLoginMutation = () => {
  const dispatch = useDispatch();

  return useMutation<LoginProfile, Error, LoginVariables>({
    mutationFn: (variables) =>
      dispatch(
        login(
          variables.email,
          variables.password,
          variables.rememberMe ?? false
        ) as any
      ) as unknown as Promise<LoginProfile>,
  });
};
