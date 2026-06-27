import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface BranchItem {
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

const fetchBranchAll = async (): Promise<BranchItem[]> => {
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
    queryKey: ['atm', 'branch-all'],
    queryFn: fetchBranchAll,
  });
  return { ...query, data: query.data ?? [] };
};

export interface DenominatorItem {
  denominator_id: string;
  value: number;
  description: string;
}

const compareDenominator = (a: DenominatorItem, b: DenominatorItem) => {
  if (a.value < b.value) {
    return -1;
  }
  if (a.value > b.value) {
    return 1;
  }
  return 0;
};

const fetchDenominatorList = async (): Promise<DenominatorItem[]> => {
  const response = await http.get(`/denominators/list`);
  const list = (response.data.data as any[]) ?? [];
  return list
    .map((item) => ({
      denominator_id: item?.denominator_id,
      value: item?.value,
      description: '',
    }))
    .sort(compareDenominator);
};

export const useDenominatorList = () => {
  const query = useQuery({
    queryKey: ['atm', 'denominator-list'],
    queryFn: fetchDenominatorList,
  });
  return { ...query, data: query.data ?? [] };
};
