import { useMutation, useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';
import { extractErrorMessage } from './errorMessage';
import { ListMeta, MutationResult } from './useUsers';

const emptyMeta: ListMeta = { pagination: 1, total: 0, limit: 10, page: 1 };

export interface BranchListParams {
  page: number;
  limit: number;
  keyword: string;
  sort: string;
}

export interface BranchListItem {
  id: string;
  code: string;
  users: any;
  name: string;
  location: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface BranchListResult {
  branch: BranchListItem[];
  meta: ListMeta;
}

const fetchBranchList = async (
  params: BranchListParams
): Promise<BranchListResult> => {
  const { page, limit, keyword, sort } = params;
  const response = await http.get(
    `/branches?limit=${limit}&page=${page}&keyword=${keyword}&sort=${sort}`
  );
  const body = response.data as {
    data?: any[];
    meta: { total: number; limit: number; page: number };
  };
  let branch: BranchListItem[] = [];
  if (body.data && body.data.length > 0) {
    branch = body.data.map((item) => ({
      id: item?.branch_id,
      code: item?.code,
      users: item?.Users,
      name: item?.name,
      location: item.location,
      createdBy: item.created_by,
      updatedBy: item.updated_by,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));
  }
  return {
    branch,
    meta: {
      pagination: Math.ceil(body.meta.total / body.meta.limit),
      total: body.meta.total,
      limit: body.meta.limit,
      page: body.meta.page,
    },
  };
};

export const useBranchList = (params: BranchListParams) => {
  const query = useQuery({
    queryKey: ['master', 'branch-list', params],
    queryFn: () => fetchBranchList(params),
  });
  return { ...query, data: query.data ?? { branch: [], meta: emptyMeta } };
};

export interface BranchAllItem {
  id: string;
  code: string;
  name: string;
  location: string;
  rootId: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

const fetchBranchAll = async (): Promise<BranchAllItem[]> => {
  const response = await http.get(
    `/branches?sort=name}&is_group_by_root=false}`
  );
  const list = response.data.data as any[];
  if (!(list?.length > 0)) {
    return [];
  }
  return list.map((item) => ({
    id: item?.branch_id,
    code: item?.code,
    name: item?.name,
    location: item.location,
    rootId: item.root_id,
    createdBy: item.created_by,
    updatedBy: item.updated_by,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  }));
};

export const useBranchAll = () => {
  const query = useQuery({
    queryKey: ['master', 'branch-all'],
    queryFn: fetchBranchAll,
  });
  return { ...query, data: query.data ?? [] };
};

export interface BranchTreeParams {
  sort: string;
  isGroup: boolean;
}

const fetchBranchTree = async (params: BranchTreeParams): Promise<any[]> => {
  const { sort, isGroup } = params;
  const response = await http.get(
    `/branches?sort=${sort}&is_group_by_root=${isGroup}`
  );
  return (response.data.data as any[]) ?? [];
};

export const useBranchTree = (params: BranchTreeParams) => {
  const query = useQuery({
    queryKey: ['master', 'branch-tree', params],
    queryFn: () => fetchBranchTree(params),
  });
  return { ...query, data: query.data ?? [] };
};

export interface CreateBranchVariables {
  code: string;
  name: string;
  location: string;
  rootId: string | null;
}

export const useCreateBranch = () => {
  return useMutation<MutationResult & { id: string }, Error, CreateBranchVariables>({
    mutationFn: async (variables) => {
      try {
        const response = await http.post(`/branches`, {
          code: variables.code,
          name: variables.name,
          location: variables.location,
          root_id: variables.rootId ?? null,
        });
        return {
          id: response.data.data.id,
          meta: response.data.meta.http_status,
          message: 'Cabang Berhasil Ditambahkan!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export interface UpdateBranchVariables extends CreateBranchVariables {
  id: string;
}

export const useUpdateBranch = () => {
  return useMutation<MutationResult & { id: string }, Error, UpdateBranchVariables>({
    mutationFn: async (variables) => {
      try {
        const response = await http.put(`/branches/${variables.id}`, {
          code: variables.code,
          name: variables.name,
          location: variables.location,
          root_id: variables.rootId ?? null,
        });
        return {
          id: response.data.data?.id,
          meta: response.data.meta.http_status,
          message: 'Cabang Berhasil Ditambahkan!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};

export const useDeleteBranch = () => {
  return useMutation<MutationResult, Error, string>({
    mutationFn: async (id) => {
      try {
        const response = await http.delete(`/branches/${id}`);
        return {
          meta: response.data.meta.http_status,
          message: 'Cabang Berhasil Dihapus!',
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error));
      }
    },
  });
};
