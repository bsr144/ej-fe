import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import Table from '../../../components/table/Table';
import Button from '../../../components/button/Button';
import Dropdown from '../../../components/dropdown/Dropdown';
import Modal from '../../../components/modal/Modal';
import DatePicker from '../../../components/datepicker/DatePicker';
import {
  formatRequestDownloadDate,
  formatRupiah,
  formatDisplayDate,
} from '../../../helpers/functionFormat';
import { tableFunction } from '../../../helpers/functionEJ';
import Loader from '../../../components/loader/Loader';
import { useReplenishmentCategoryList } from '../api/useReplenishmentCategoryList';
import { useDownloadReplenishment } from '../api/useDownloadReplenishment';

interface DropdownOption {
  value: string;
  name: string;
}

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

interface DashboardKasusSelisihProps {
  listMonth: () => DropdownOption[];
  listYear: () => DropdownOption[];
}

const DashboardKasusSelisih = ({
  listMonth,
  listYear,
}: DashboardKasusSelisihProps) => {
  const profile = useSelector((state: any) => state.auth.profile);
  const branchId = profile?.branchId;

  const [month, setMonth] = useState<DropdownOption>(
    listMonth()[new Date().getMonth()]
  );
  const [year, setYear] = useState<DropdownOption>({
    value: new Date().getFullYear().toString(),
    name: new Date().getFullYear().toString(),
  });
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

  const { data: selisihData, isLoading } = useReplenishmentCategoryList({
    page: tableConfig.page,
    limit: tableConfig.limit,
    keyword: tableConfig.search,
    sort: tableConfig.sort,
    category: 'SELISIH',
    month: month.value,
    year: year.value,
    branchId,
  });

  const downloadMutation = useDownloadReplenishment();
  const loading = isLoading || downloadMutation.isPending;

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = identifier === 'search' ? 1 : page;
      return { ...prevState, [identifier]: value, page: page };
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

  const onDownloadReplenishment = async () => {
    setModalDate((prevState) => ({ ...prevState, show: false }));
    try {
      const response: any = await downloadMutation.mutateAsync({
        keyword: '',
        sort: 'replenishment_id',
        category: 'SELISIH',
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
      fileLink.setAttribute('download', 'Laporan Kasus Selisih.xlsx');
      document.body.appendChild(fileLink);
      fileLink.click();
      fileLink.remove();
    } catch (error) {
      // download failure leaves the table state untouched
    }
  };

  const formatTable = (data: any[]) => {
    const newKasusSelisihList = data.map((item) => {
      return {
        id: item.replenishment_id,
        idComponent: (
          <Link
            to={`/rekonsiliasi/${item.replenishment_id}`}
            style={{ textAlign: 'left' }}
          >
            <div style={{ color: '#4991F2' }}>{item.replenishment_id}</div>
          </Link>
        ),
        terminalId: (
          <div style={{ color: '#4991F2' }}>{item?.atm?.atm_label}</div>
        ),
        atm: item.atm.name,
        status: tableFunction.checkingStatus(item.status),
        tgl: formatDisplayDate(item.updated_at),
        saldoAwal: formatRupiah(item.beginning_balance, '.'),
        saldoIsi: formatRupiah(item.replenishment_balance, '.'),
        saldoEJ: formatRupiah(item.ej_balance, '.'),
        saldoAkhir: formatRupiah(item.return_balance, '.'),
        selisih: (
          <div style={{ color: 'red' }}>
            {formatRupiah(item.difference_balance, '.')}
          </div>
        ),
        aksi: (
          <Link
            to={`/add-notes/${item.replenishment_id}`}
            style={{ textAlign: 'left' }}
          >
            <Button className='btn-default action_catatan' title='+ Catatan' />
          </Link>
        ),
      };
    });
    return newKasusSelisihList;
  };

  const columns = useMemo(
    () => [
      {
        name: 'ID Replenishment',
        style: { width: 100 },
      },
      {
        name: 'Terminal ID',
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
        name: 'Saldo EJ',
        style: { width: 100 },
      },
      {
        name: 'Saldo Akhir Cek Fisik',
        style: { width: 100 },
      },
      {
        name: 'Selisih',
        style: { width: 100 },
      },
      {
        name: 'Aksi',
        style: { width: 100, textAlign: 'center' },
      },
    ],
    []
  );

  return (
    <div className='row'>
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
      <div className='col-12'>
        <h3 className='title-dashboard'>Kasus Selisih</h3>
        <Table
          columns={columns}
          data={formatTable(selisihData.data)}
          useHeader={true}
          useFooter={true}
          stickyLeft={[0]}
          stickyBodyLeft={['idComponent']}
          stickyRight={[9]}
          stickyBodyRight={['aksi']}
          rightHeaderComponent={
            <div style={{ display: 'flex' }}>
              <div>
                <Dropdown
                  style={{ width: '140px' }}
                  value={month}
                  options={listMonth()}
                  onChange={(value: DropdownOption) => setMonth(value)}
                />
              </div>
              <div style={{ marginRight: '10px', marginLeft: '10px' }}>
                <Dropdown
                  style={{ width: '100px' }}
                  value={year}
                  options={listYear()}
                  onChange={(value: DropdownOption) => setYear(value)}
                />
              </div>
              <div>
                <Button
                  className='action_unduhLaporan'
                  style={{ padding: '12px 20px' }}
                  title='Unduh Laporan'
                  onClick={openModalDate}
                />
              </div>
            </div>
          }
          tableConfig={tableConfig}
          onChange={(identifier: keyof TableConfig, value: any) =>
            onChangeTable(identifier, value)
          }
          meta={selisihData.meta}
        />
      </div>
    </div>
  );
};

export default DashboardKasusSelisih;
