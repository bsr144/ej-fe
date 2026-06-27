import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface DenominatorItem {
  denominator_id: string;
  value: number;
  description: string;
}

const compare = (a: DenominatorItem, b: DenominatorItem) => {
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
    .sort(compare);
};

export const useDenominatorList = () => {
  const query = useQuery({
    queryKey: ['master', 'denominator-list'],
    queryFn: fetchDenominatorList,
  });
  return { ...query, data: query.data ?? [] };
};
