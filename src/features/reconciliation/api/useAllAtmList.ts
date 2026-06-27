import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface AtmListItem {
  id: string;
  name: string;
  location: string;
  merk: string;
  atm_label: string;
  description: string;
  saldo: number;
  account_no: string;
  createdAt: string;
  updatedAt: string;
}

const fetchAllAtmList = async (): Promise<AtmListItem[]> => {
  const response = await http.get(`/atm/list`);
  const list = (response.data.data as any[]) ?? [];
  return list.map((item) => ({
    id: item.atm_id,
    name: item.name,
    location: item.location,
    merk: item.merk,
    atm_label: item.atm_label,
    description: item.description,
    saldo: item.balance,
    account_no: item?.account_no,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  }));
};

export const useAllAtmList = () => {
  const query = useQuery({
    queryKey: ['reconciliation', 'atm-list'],
    queryFn: fetchAllAtmList,
  });

  return { ...query, data: query.data ?? [] };
};
