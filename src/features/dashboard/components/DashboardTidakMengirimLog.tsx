import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Table from '../../../components/table/Table';
import Loader from '../../../components/loader/Loader';
import { useDashboardAtmList } from '../api/useDashboardAtmList';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

const DashboardTidakMengirimLog = () => {
  const navigate = useNavigate();
  const profile = useSelector((state: any) => state.auth.profile);
  const branchId = profile?.branchId;

  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'name',
    limit: 10,
  });

  const { data: atmData, isLoading } = useDashboardAtmList({
    page: tableConfig.page,
    limit: tableConfig.limit,
    keyword: tableConfig.search,
    sort: tableConfig.sort,
    branchId,
    state: 'inactive',
  });

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = identifier === 'search' ? 1 : page;
      return { ...prevState, [identifier]: value, page: page };
    });
  };

  const formatTable = (data: any[]) => {
    return data.map((item) => {
      return {
        id: item.id,
        idComponent: (
          <label
            className='id-dashboard'
            onClick={() => navigate(`/atm/${item.id}`, { state: { ...item } })}
          >
            <div style={{ color: '#4991F2' }}>{item.id}</div>
          </label>
        ),
        terminalId: <div style={{ color: '#4991F2' }}>{item?.atm_label}</div>,
        name: item.name,
      };
    });
  };

  const columns = useMemo(() => {
    let cols: any[] = [];
    if (profile.roleId === 2) {
      cols.push({
        name: 'Aksi',
        style: { width: 100, textAlign: 'center' },
      });
    }

    cols = [
      ...[
        {
          name: 'ID ATM',
          style: { width: 100 },
        },
        {
          name: 'Terminal ID',
          style: { width: 100 },
        },
        {
          name: 'ATM',
          style: { width: '30%' },
        },
      ],
    ];
    return cols;
  }, [profile.roleId]);

  return (
    <div className='row'>
      <Loader show={isLoading} />
      <div className='col-12'>
        <h3 className='title-dashboard'>Tidak Mengirim Log</h3>
        <Table
          columns={columns}
          data={formatTable(atmData.atm)}
          useHeader={true}
          useFooter={true}
          tableConfig={tableConfig}
          onChange={(identifier: keyof TableConfig, value: any) =>
            onChangeTable(identifier, value)
          }
          meta={atmData.meta}
        />
      </div>
    </div>
  );
};

export default DashboardTidakMengirimLog;
