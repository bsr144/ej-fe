import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

// Standalone GET /atm/list, mirroring the old getAllATMList thunk's mapping. The
// thunk also dispatched GET_LIST_ATM into the redux atm slice; the migrated screens
// read this query instead, so the dispatch is dropped here. getAllATMList stays in
// other.jsx for its remaining non-migrated caller.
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

const fetchAtmList = async (): Promise<AtmListItem[]> => {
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

export const useAtmList = () => {
  const query = useQuery({
    queryKey: ['logej', 'atm-list'],
    queryFn: fetchAtmList,
  });
  return { ...query, data: query.data ?? [] };
};
