import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import '../../../pages/main/rekonsiliasi/rekonsiliasi-dokumen.css';

import Loader from '../../../components/loader/Loader';
import DatePicker from '../../../components/datepicker/DatePicker';
import Table from '../../../components/table/Table';
import { formatRupiah } from '../../../helpers/functionFormat';
import { useMonitoringDay, MonitoringAtm } from '../api/useMonitoringDay';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

const Monitoring = () => {
  useDocumentTitle('Monitoring');
  const profile = useSelector((state: any) => state.auth.profile);
  const branchId = profile?.branchId;

  const [date, setDate] = useState<Date>(new Date());
  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'ASC',
    limit: 10,
  });

  const { data: result, isLoading } = useMonitoringDay({
    limit: tableConfig.limit,
    page: tableConfig.page,
    sort: tableConfig.sort,
    date,
    search: tableConfig.search,
    branchId,
  });

  const totalAmount = formatRupiah(result.data.amount_missmatch, '.');
  const totalMissMatch = result.data.total_missmatch;
  const atmList = result.data.atm_list ?? [];
  const meta = {
    pagination:
      result.meta.total === 0
        ? 1
        : Math.ceil((result.data.total ?? NaN) / result.meta.limit),
    total: result.meta.total,
    limit: result.meta.limit,
    page: result.meta.page,
  };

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

  const formatTable = (data: MonitoringAtm[]) => {
    return data?.map((item) => {
      return {
        name: item?.atm_name,
        total: item.total_missmatch,
        totalChecked: item.total_checked_missmatch,
      };
    });
  };

  const columns = useMemo(
    () => [
      {
        name: 'Nama ATM',
        style: { width: 100, fontSize: '14px' },
      },
      {
        name: 'Jumlah Missmatch',
        style: { width: 300, fontSize: '14px' },
      },
      {
        name: 'Jumlah Missmatch Yang Sudah Dicek',
        style: { width: 250, fontSize: '14px' },
      },
    ],
    []
  );

  return (
    <div>
      <h2 className='page-header'>Monitoring</h2>
      <Loader show={isLoading} />
      <div className='row container-detail-rekonsiliasi'>
        <div className='col-8 col-md-12 col-sm-12'>
          <div
            className='col-4 col-md-12 col-sm-12'
            style={{ marginBottom: '20px' }}
          >
            <label className='label-detail-rekonsiliasi'>Tanggal</label>
            <div style={{ width: '100%', marginTop: '5px' }}>
              <DatePicker
                date={date}
                onchangeDate={(date: Date) => setDate(date)}
                customInputStyle={{ paddingTop: '8px', paddingBottom: '8px' }}
                label='Pilih Tanggal'
              />
            </div>
          </div>
        </div>
      </div>
      <div className='col-12' style={{ display: 'flex' }}>
        <div style={{ marginRight: 20 }}>
          <div className='card-info-rekon-doc'>
            <div className='title-info-rekon-doc'>Total Missmatch</div>
            <div className='value-info-rekon-doc'>{totalMissMatch}</div>
          </div>
        </div>
        <div style={{ marginRight: 20 }}>
          <div className='card-info-rekon-doc'>
            <div className='title-info-rekon-doc'>Amount Missmatch</div>
            <div
              className='amount-info-rekon-doc'
              style={{
                fontSize:
                  totalAmount?.length > 10
                    ? ((242 / totalAmount?.length) * 1.4).toString() + 'px'
                    : '25px',
              }}
            >
              {totalAmount}
            </div>
          </div>
        </div>
      </div>
      <div
        className='col-8 col-md-12 col-sm-12'
        style={{ marginTop: '20px' }}
      >
        <h3 style={{ marginBottom: 20 }}>Data Missmatch per hari</h3>
      </div>
      <Table
        columns={columns}
        data={formatTable(atmList ?? [])}
        useHeader
        useFooter
        stickyLeft={[0]}
        stickyBodyLeft={['idComponent']}
        tableConfig={tableConfig}
        onChange={(identifier: keyof TableConfig, value: any) =>
          onChangeTable(identifier, value)
        }
        meta={meta}
      />
    </div>
  );
};

export default Monitoring;
