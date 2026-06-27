import { useEffect, useState } from 'react';
import Table from '../../../components/table/Table';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import { formatDisplayDate } from '../../../helpers/functionFormat';
import { useAuditList } from '../api/useAuditList';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

interface AlertState {
  show: boolean;
  message?: string;
  isError?: boolean;
}

const Audit = () => {
  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'name',
    limit: 10,
  });
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const auditData = useAuditList({
    page: tableConfig.page,
    limit: tableConfig.limit,
    keyword: tableConfig.search,
    sort: tableConfig.sort,
  });

  useEffect(() => {
    if (auditData.isError) {
      setAlert((prev) => ({
        ...prev,
        show: true,
        message: (auditData.error as Error)?.message ?? 'Internal Server Error',
        isError: true,
      }));
    }
  }, [auditData.isError, auditData.error]);

  const formatTable = (data: any[]) => {
    if (!data) {
      return [];
    }
    const newAuditList = data.map((item) => {
      return {
        id: item.com_log_detail_id,
        user: (
          <div>
            <div>{item.user.name}</div>
            <div>{item.user.email}</div>
          </div>
        ),
        aksi: item.endpoint ? item.endpoint : 'Inisiasi Ulang',
        timestamp: (
          <div style={{ flex: 'wrap', whiteSpace: 'initial' }}>
            {formatDisplayDate(item.created_at)}
          </div>
        ),
        userAgent: (
          <div style={{ flex: 'wrap', whiteSpace: 'initial' }}>
            {item.user_agent}
          </div>
        ),
        ipAddress: item.ip_address ? item.ip_address : '127.0.0.1',
      };
    });

    return newAuditList;
  };

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = identifier === 'search' ? 1 : page;
      return { ...prevState, [identifier]: value, page: page };
    });
  };

  const columns = [
    {
      name: 'User',
      style: { width: 200 },
    },
    {
      name: 'Aksi',
      style: { width: 100 },
    },
    {
      name: 'Timestamp',
      style: { width: 200 },
    },
    {
      name: 'User Agent',
      style: { width: 600 },
    },
    {
      name: 'IP Address',
      style: { width: 100 },
    },
  ];

  return (
    <div
      className='col-12'
      style={{ minHeight: '100vh', marginBottom: '150px' }}
    >
      <Loader show={auditData.isFetching} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
      />
      <div className='row'>
        <div className='col-12'>
          <Table
            columns={columns}
            data={formatTable(auditData.data.data)}
            useHeader
            useFooter
            tableConfig={tableConfig}
            onChange={onChangeTable}
            meta={auditData.data.meta}
          />
        </div>
      </div>
    </div>
  );
};

export default Audit;
