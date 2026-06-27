import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

import Card from '../../../components/card/Card';
import Dropdown from '../../../components/dropdown/Dropdown';
import Table from '../../../components/table/Table';
import {
  formatRupiah,
  formatUTCDisplayDate,
  formatRequestDateOnly,
} from '../../../helpers/functionFormat';
import DatePicker from '../../../components/datepicker/DatePicker';
import Loader from '../../../components/loader/Loader';
import { useAtmTransactions } from '../api/useAtmTransactions';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface SourceOption {
  value: string;
  name: string;
}

const DetailFileRekon = () => {
  useDocumentTitle('Detail File Rekonsiliasi');
  const location = useLocation();
  const locationState = (location.state ?? {}) as {
    atmId?: string;
    atmName?: string;
  };

  const [date, setDate] = useState<Date>(new Date());
  const [sourceType, setSourceType] = useState<SourceOption>({
    value: 'EJ',
    name: 'EJ',
  });
  const atmId = locationState.atmId ?? null;
  const atmName = locationState.atmName ?? null;

  const { data: transactions, isFetching } = useAtmTransactions({
    atmId,
    sourceType: sourceType.value,
    date: formatRequestDateOnly(date),
  });

  const formatTable = (data: any[]) => {
    const newInisiasiList = data.map((item) => {
      return {
        nomorResi: item.resi_number,
        dateTime: formatUTCDisplayDate(item.date_time),
        total: formatRupiah(item.total, '.'),
        type: item.type,
        fileId: '#' + item.transaction_id,
        lineNumber: <div style={{ textAlign: 'center' }}>16</div>,
      };
    });

    return newInisiasiList;
  };

  const columns = useMemo(
    () => [
      { name: 'Nomor Resi', style: { width: '18%' } },
      { name: 'Tanggal', style: { width: '18%' } },
      { name: 'Jumlah', style: { width: '20%' } },
      { name: 'Tipe Transaksi', style: { width: '16%' } },
      { name: 'File ID', style: { width: '16%' } },
      { name: 'Line Number', style: { width: 200, textAlign: 'center' } },
    ],
    []
  );

  return (
    <div>
      <Loader show={isFetching} />
      <h2 className='page-header header-detail-rekonsiliasi'>
        Detail File Rekon EJ
      </h2>
      <div className='row container-detail-rekonsiliasi'>
        <div className='col-8 col-sm-12'>
          <Card className='card-detail-rekonsiliasi'>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>ATM</label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>{`${atmId} - ${atmName}`}</label>
              </div>
            </div>
          </Card>
        </div>
      </div>
      <div className='row'>
        <div className='col-12' style={{ display: 'flex' }}>
          <div style={{ marginRight: 20 }}>
            <div
              className='label-detail-rekonsiliasi'
              style={{ marginBottom: 5 }}
            >
              Tipe Dokumen
            </div>
            <Dropdown
              style={{ width: '200px' }}
              styleValue={{ paddingTop: 8, paddingBottom: 8 }}
              value={sourceType}
              options={[
                { value: 'EJ', name: 'EJ' },
                { value: 'SWITCHING', name: 'Switching' },
                { value: 'CORE', name: 'Core Banking' },
              ]}
              onChange={(item: SourceOption) => setSourceType(item)}
            />
          </div>
          <div>
            <div
              className='label-detail-rekonsiliasi'
              style={{ marginBottom: 5 }}
            >
              Tanggal
            </div>
            <div style={{ width: '220px' }}>
              <DatePicker
                label='Tanggal Isi Ulang'
                date={date}
                onchangeDate={(value: Date) => setDate(value)}
                customInputStyle={{ paddingTop: '8px', paddingBottom: '8px' }}
              />
            </div>
          </div>
        </div>
        <div className='col-12'>
          <h4
            className='page-header header-detail-rekonsiliasi'
            style={{ marginTop: 15, marginBottom: 15 }}
          >
            Daftar Transaksi
          </h4>
          <Table columns={columns} data={formatTable(transactions)} />
        </div>
      </div>
    </div>
  );
};

export default DetailFileRekon;
