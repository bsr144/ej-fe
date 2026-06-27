import { useMutation, useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';

export interface ListMeta {
  pagination: number;
  total: number;
  limit: number;
  page: number;
}

export interface UserListParams {
  page: number;
  limit: number;
  keyword: string;
  sort: string;
  roleId: number | null;
}

export interface UserListResult {
  data: any[];
  meta: ListMeta;
}

export interface RoleListResult {
  data: any[];
  meta: ListMeta;
}

const emptyMeta: ListMeta = { pagination: 1, total: 0, limit: 10, page: 1 };

const fetchUserList = async (
  params: UserListParams
): Promise<UserListResult> => {
  const { page, limit, keyword, sort, roleId } = params;
  let role = '';
  if (roleId) {
    role += `&role_id=${roleId}`;
  }
  const response = await http.get(
    `/super-admin/users?page=${page}&limit=${limit}&keyword=${keyword}&sort=${sort}${role}`
  );
  const body = response.data as {
    data: any[];
    meta: { total: number; limit: number; page: number };
  };
  return {
    data: body.data,
    meta: {
      pagination: Math.ceil(body.meta.total / body.meta.limit),
      total: body.meta.total,
      limit: body.meta.limit,
      page: body.meta.page,
    },
  };
};

export const useUserList = (params: UserListParams) => {
  const query = useQuery({
    queryKey: ['master', 'user-list', params],
    queryFn: () => fetchUserList(params),
  });
  return { ...query, data: query.data ?? { data: [], meta: emptyMeta } };
};

const fetchRoleList = async (): Promise<RoleListResult> => {
  const response = await http.get(`/super-admin/roles`);
  const body = response.data as {
    data: any[];
    meta: { total: number; limit: number; page: number };
  };
  return {
    data: body.data,
    meta: {
      pagination: Math.ceil(body.meta.total / body.meta.limit),
      total: body.meta.total,
      limit: body.meta.limit,
      page: body.meta.page,
    },
  };
};

export const useRoleList = () => {
  const query = useQuery({
    queryKey: ['master', 'role-list'],
    queryFn: fetchRoleList,
  });
  return { ...query, data: query.data ?? { data: [], meta: emptyMeta } };
};

export interface MutationResult {
  meta: number;
  message: string;
  data?: any;
}

export interface CreateUserVariables {
  email: string;
  name: string;
  phone: string;
  password: string;
  branch_id: string[];
}

export const useCreateUser = () => {
  return useMutation<MutationResult, Error, CreateUserVariables>({
    mutationFn: async (variables) => {
      try {
        const response = await http.post(`/super-admin/users`, {
          email: variables.email,
          name: variables.name,
          phone: variables.phone,
          password: variables.password,
          is_active_flag: true,
          branch_ids: variables.branch_id,
        });
        return {
          meta: response.data.meta.http_status,
          message: 'Tambah User Berhasil!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export interface EditUserVariables extends CreateUserVariables {
  id: string;
}

export const useEditUser = () => {
  return useMutation<MutationResult, Error, EditUserVariables>({
    mutationFn: async (variables) => {
      try {
        const response = await http.put(`/super-admin/users/${variables.id}`, {
          email: variables.email,
          name: variables.name,
          phone: variables.phone,
          password: variables.password,
          is_active_flag: true,
          branch_ids: variables.branch_id,
        });
        return {
          meta: response.data.meta.http_status,
          message: 'Update User Berhasil!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useFindUser = () => {
  return useMutation<MutationResult, Error, string>({
    mutationFn: async (id) => {
      try {
        const response = await http.get(`/super-admin/users/${id}`);
        return {
          meta: response.data.meta.http_status,
          message: 'Success Find User',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useDeleteUser = () => {
  return useMutation<MutationResult, Error, string>({
    mutationFn: async (uid) => {
      try {
        const response = await http.delete(`/super-admin/users/${uid}`);
        return {
          meta: response.data.meta.http_status,
          message: 'Hapus User Berhasil!',
          data: response.data.message,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export interface AssignRoleVariables {
  userId: string;
  roleId: number;
}

export const useAssignRoleUser = () => {
  return useMutation<MutationResult, Error, AssignRoleVariables>({
    mutationFn: async (variables) => {
      try {
        const response = await http.post(`/super-admin/role-users`, {
          role_id: variables.roleId,
          user_id: variables.userId,
        });
        return {
          meta: response.data.meta.http_status,
          message: 'Set Role User Berhasil!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useGetRoleUserId = () => {
  return useMutation<MutationResult, Error, string>({
    mutationFn: async (userId) => {
      try {
        const response = await http.get(
          `/super-admin/role-users/list?user_id=${userId}`
        );
        return {
          meta: response.data.meta.http_status,
          message: 'Set Role User Berhasil!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export interface UpdateRoleVariables {
  id: string;
  userId: string;
  roleId: number;
}

export const useUpdateRoleUser = () => {
  return useMutation<MutationResult, Error, UpdateRoleVariables>({
    mutationFn: async (variables) => {
      try {
        const response = await http.put(
          `/super-admin/role-users/${variables.id}`,
          {
            role_id: variables.roleId,
            user_id: variables.userId,
          }
        );
        return {
          meta: response.data.meta.http_status,
          message: 'Get User Role ID Berhasil!',
          data: response.data.data,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
