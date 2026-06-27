import { useQuery } from '@tanstack/react-query';
import http from '../../../shared/lib/http';

export interface ReconciliationDocumentParams {
  atmId: string | null;
  sourceType: string;
  sourceType2: string;
  date: string;
}

export interface ReconciliationDocument {
  transactions: any[];
  is_matched: boolean;
  message: string;
}

const emptyDocument: ReconciliationDocument = {
  transactions: [],
  is_matched: false,
  message: 'Data Tidak Tersedia',
};

const fetchReconciliationDocument = async (
  params: ReconciliationDocumentParams
): Promise<ReconciliationDocument> => {
  const { atmId, sourceType, sourceType2, date } = params;
  const query = `?atm_id=${atmId}&main_document=${sourceType.toLocaleUpperCase()}&second_document=${sourceType2.toLocaleUpperCase()}&date=${date}`;
  const response = await http.get(`/reconciliation${query}`);
  return (response.data.data as ReconciliationDocument) ?? emptyDocument;
};

export const useReconciliationDocument = (
  params: ReconciliationDocumentParams
) => {
  const query = useQuery({
    queryKey: ['reconciliation', 'document', params],
    queryFn: () => fetchReconciliationDocument(params),
    enabled: !!params.atmId,
  });

  return { ...query, data: query.data ?? emptyDocument };
};
