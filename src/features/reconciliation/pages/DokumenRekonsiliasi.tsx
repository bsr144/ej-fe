import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { ReactComponent as CheckCircle } from '../../../assets/icons/check-circle.svg';
import Card from '../../../components/card/Card';
import DatePicker from '../../../components/datepicker/DatePicker';
import Dropdown from '../../../components/dropdown/Dropdown';
import Loader from '../../../components/loader/Loader';
import Table from '../../../components/table/Table';
import { useState } from 'react';
import {
  formatRequestDateOnly,
  formatRupiah,
  formatUTCDisplayDate,
} from '../../../helpers/functionFormat';
import { useReconciliationDocument } from '../api/useReconciliationDocument';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface SourceOption {
  value: string;
  name: string;
}

const DokumenRekonsiliasi = () => {
  useDocumentTitle('Dokumen Rekonsiliasi');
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
  const [sourceType2, setSourceType2] = useState<SourceOption>({
    value: 'EJ',
    name: 'EJ',
  });
  const atmId = locationState.atmId ?? null;
  const atmName = locationState.atmName ?? null;

  const { data: documents, isFetching } = useReconciliationDocument({
    atmId,
    sourceType: sourceType.value,
    sourceType2: sourceType2.value,
    date: formatRequestDateOnly(date),
  });

  const formatTable = (data: any) => {
    let newInisiasiList: any[] = [];
    if (data && data.transactions) {
      newInisiasiList = data.transactions.map((item: any) => {
        return {
          id: item.transaction_id,
          nomorResi: item.resi_number,
          dateTime: formatUTCDisplayDate(item.date_time),
          total: formatRupiah(item.total, '.'),
          type: item.type,
          fileId: '#' + item.transaction_id,
          lineNumber: <div style={{ textAlign: 'center' }}>16</div>,
        };
      });
    }

    return newInisiasiList;
  };

  const columns = useMemo(
    () => [
      { name: 'Nomor Resi', style: { width: '18%' } },
      { name: 'Tanggal', style: { width: '16%' } },
      { name: 'Jumlah', style: { width: '20%' } },
      { name: 'Tipe Transaksi', style: { width: '16%' } },
      { name: 'File ID', style: { width: '18%' } },
      { name: 'Line Number', style: { width: 200, textAlign: 'center' } },
    ],
    []
  );

  return (
    <div>
      <Loader show={isFetching} />
      <h2 className='page-header header-detail-rekonsiliasi'>
        Rekonsiliasi Dokumen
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
        <div
          className='col-12'
          style={{ display: 'flex', justifyContent: 'space-between' }}
        >
          <div className='col-8' style={{ display: 'flex' }}>
            <div style={{ marginRight: 20 }}>
              <div
                className='label-detail-rekonsiliasi'
                style={{ marginBottom: 5 }}
              >
                Dokumen Utama
              </div>
              <Dropdown
                style={{ width: '200px' }}
                styleValue={{ paddingTop: 8, paddingBottom: 8 }}
                value={sourceType}
                options={[
                  { value: 'ej', name: 'EJ' },
                  { value: 'switching', name: 'Switching' },
                  { value: 'core', name: 'Core Banking' },
                ]}
                onChange={(item: SourceOption) => setSourceType(item)}
              />
            </div>
            <div style={{ marginRight: 20 }}>
              <div
                className='label-detail-rekonsiliasi'
                style={{ marginBottom: 5 }}
              >
                Dokumen Pendamping
              </div>
              <Dropdown
                style={{ width: '200px' }}
                styleValue={{ paddingTop: 8, paddingBottom: 8 }}
                value={sourceType2}
                options={[
                  { value: 'ej', name: 'EJ' },
                  { value: 'switching', name: 'Switching' },
                  { value: 'core', name: 'Core Banking' },
                ]}
                onChange={(item: SourceOption) => setSourceType2(item)}
              />
            </div>
          </div>
          <div
            className='col-4'
            style={{ justifyContent: 'flex-end', display: 'flex' }}
          >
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
                  customInputStyle={{
                    paddingTop: '8px',
                    paddingBottom: '8px',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {documents.is_matched ? (
        <div
          className='col-12'
          style={{
            background: '#EFFCF4',
            paddingTop: '10px',
            paddingBottom: '10px',
            textAlign: 'center',
            borderRadius: '8px',
            marginTop: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle />
            <div
              style={{
                fontWeight: 'bold',
                color: '#34774C',
                marginLeft: '10px',
              }}
            >
              Data Sudah Sesuai
            </div>
          </div>
        </div>
      ) : documents.transactions && documents.transactions.length > 0 ? (
        <div className='col-12'>
          <h4
            className='page-header header-detail-rekonsiliasi'
            style={{ marginTop: 15, marginBottom: 15 }}
          >
            Tidak Sesuai
          </h4>
          <Table columns={columns} data={formatTable(documents)} />
        </div>
      ) : (
        <div
          className='col-12'
          style={{
            background: '#fcf0ef',
            paddingTop: '10px',
            paddingBottom: '10px',
            textAlign: 'center',
            borderRadius: '8px',
            marginTop: '20px',
          }}
        >
          <div style={{ fontWeight: 'bold', color: '#773434' }}>
            Data Tidak Ada
          </div>
        </div>
      )}
    </div>
  );
};

export default DokumenRekonsiliasi;
