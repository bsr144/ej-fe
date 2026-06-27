import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import '../../../pages/main/rekonsiliasi/rekonsiliasi.css';

import Table from '../../../components/table/Table';
import Button from '../../../components/button/Button';
import Loader from '../../../components/loader/Loader';
import Modal from '../../../components/modal/Modal';
import DatePicker from '../../../components/datepicker/DatePicker';
import { useDownloadReplenishment } from '../../atm/api/useReplenishmentList';
import {
  formatRupiah,
  formatUTCDisplayDate,
  formatRequestDownloadDate,
} from '../../../helpers/functionFormat';
import { tableFunction } from '../../../helpers/functionEJ';
import { useReconciliationList } from '../api/useReconciliationList';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

interface ModalDate {
  show: boolean;
  useHeader: boolean;
  title: string;
  dateRange: [Date | null, Date | null];
}

const ReconciliationList = () => {
  useDocumentTitle('Rekonsiliasi');
  const profile = useSelector((state: any) => state.auth.profile);
  const branchId = profile?.branchId;
  const downloadReplenishment = useDownloadReplenishment();

  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'name',
    limit: 10,
  });
  const [modalDate, setModalDate] = useState<ModalDate>({
    show: false,
    useHeader: false,
    title: 'Unduh Laporan',
    dateRange: [null, null],
  });
  const [downloading, setDownloading] = useState(false);

  const { data: reconResult, isLoading } = useReconciliationList({
    page: tableConfig.page,
    limit: tableConfig.limit,
    keyword: tableConfig.search,
    sort: tableConfig.sort,
    branchId,
  });

  const loading = isLoading || downloading;

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = identifier === 'search' ? 1 : page;
      return {
        ...prevState,
        [identifier]: value,
        page: page,
      };
    });
  };

  const openModalDate = () => {
    setModalDate((prevState) => ({
      ...prevState,
      show: true,
      useHeader: true,
      dateRange: [null, null],
    }));
  };

  const onchangeRangeDate = (date: [Date | null, Date | null]) => {
    setModalDate((prevState) => ({ ...prevState, dateRange: date }));
  };

  const formatTable = (data: any[]) => {
    const newRekonsiliasiList = data.map((item) => {
      return {
        id: item.replenishment_id,
        idComponent: (
          <Link to={`/rekonsiliasi/${item.replenishment_id}`}>
            <div style={{ color: '#4991F2' }}>{item.replenishment_id}</div>
          </Link>
        ),
        atm: item.atm.name,
        status: tableFunction.checkingStatus(item.status),
        tgl: formatUTCDisplayDate(item.updated_at),
        saldoAwal: formatRupiah(item.beginning_balance, '.'),
        saldoIsi: formatRupiah(item.replenishment_balance, '.'),
        saldoEJ: formatRupiah(item.ej_balance, '.'),
        saldoAkhir: formatRupiah(item.return_balance, '.'),
        selisih: (
          <div className='selisih-dashboard'>
            {formatRupiah(item.difference_balance, '.')}
          </div>
        ),
      };
    });
    return newRekonsiliasiList;
  };

  const onDownloadReplenishment = async () => {
    setModalDate((prevState) => ({ ...prevState, show: false }));
    setDownloading(true);
    try {
      const response: any = await downloadReplenishment.mutateAsync({
        keyword: '',
        sort: 'replenishment_id',
        category: 'REKONSILIASI',
        startDate: modalDate.dateRange[0]
          ? formatRequestDownloadDate(modalDate.dateRange[0])
          : null,
        endDate: modalDate.dateRange[1]
          ? formatRequestDownloadDate(modalDate.dateRange[1])
          : null,
        atmId: null,
      });
      var fileURL = window.URL.createObjectURL(new Blob([response.data]));
      var fileLink = document.createElement('a');
      fileLink.href = fileURL;
      fileLink.setAttribute('download', 'Laporan Rekonsiliasi.xlsx');
      document.body.appendChild(fileLink);
      fileLink.click();
      fileLink.remove();
      setTimeout(() => {
        setDownloading(false);
      }, 2000);
    } catch (error) {
      setDownloading(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        name: 'ID Replenishment',
        style: { width: 100 },
      },
      {
        name: 'ATM',
        style: { width: 400 },
      },
      {
        name: 'Status Rekonsiliasi',
        style: { width: 200 },
      },
      {
        name: 'Tgl. Lapor',
        style: { width: 150 },
      },
      {
        name: 'Saldo Awal',
        style: { width: 100 },
      },
      {
        name: 'Saldo Isi Ulang',
        style: { width: 100 },
      },
      {
        name: 'Saldo  EJ',
        style: { width: 100 },
      },
      {
        name: 'Saldo Akhir',
        style: { width: 100 },
      },
      {
        name: 'Selisih',
        style: { width: 100 },
      },
    ],
    []
  );

  return (
    <div style={{ marginBottom: '150px' }}>
      <Loader show={loading} />
      <Modal
        useHeader={modalDate.useHeader}
        show={modalDate.show}
        modalClosed={() =>
          setModalDate((prevState) => ({ ...prevState, show: false }))
        }
        title={modalDate.title}
        style={{ top: 100, overflow: 'visible' }}
        className='modal-content-date col-25 col-md-4 col-sm-6 col-xm-4 col-xs-4'
      >
        <div className='row'>
          <div className='col-12'>
            <DatePicker
              selectsRange={true}
              date={modalDate.dateRange}
              onchangeDate={(date: [Date | null, Date | null]) =>
                onchangeRangeDate(date)
              }
              label='Semua Tanggal'
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                title={loading ? 'Mengunduh...' : 'Unduh'}
                style={{ background: '#111827', marginTop: '20px' }}
                onClick={onDownloadReplenishment}
              />
            </div>
          </div>
        </div>
      </Modal>

      <h2 className='page-header'>Rekonsiliasi</h2>
      <div className='row'>
        <div className='col-12'>
          <Table
            columns={columns}
            data={formatTable(reconResult.data as any[])}
            useHeader={true}
            useFooter={true}
            rightHeaderComponent={
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Button
                  className='action_unduhLaporan'
                  style={{ padding: '12px 20px', marginLeft: 10 }}
                  title='Unduh Laporan'
                  onClick={openModalDate}
                />
              </div>
            }
            tableConfig={tableConfig}
            onChange={(identifier: keyof TableConfig, value: any) =>
              onChangeTable(identifier, value)
            }
            meta={reconResult.meta}
          />
        </div>
      </div>
    </div>
  );
};

export default ReconciliationList;
