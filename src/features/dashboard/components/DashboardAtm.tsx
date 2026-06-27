import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Table from '../../../components/table/Table';
import Button from '../../../components/button/Button';
import { formatRupiah } from '../../../helpers/functionFormat';
import Loader from '../../../components/loader/Loader';
import { useDashboardAtmList } from '../api/useDashboardAtmList';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

const DashboardAtm = () => {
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
    state: '',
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
      if (profile.roleId === 1) {
        return {
          id: item.id,
          idComponent: (
            <label
              className='id-dashboard'
              onClick={() =>
                navigate(`/atm/${item.id}`, { state: { ...item } })
              }
            >
              <div style={{ color: '#4991F2' }}>{item.id}</div>
            </label>
          ),
          terminalId: (
            <div style={{ color: '#4991F2' }}>{item?.atm_label}</div>
          ),
          name: item.name,
          location: item.location,
          saldo: formatRupiah(item.saldo, '.'),
        };
      } else {
        return {
          id: item.id,
          viewDetail:
            profile.roleId === 1 ? null : (
              <Button
                className='btn-primary action_isiUlang'
                title='Inisiasi Isi Ulang'
                onClick={() =>
                  navigate(`/inisiasi-ulang/form-inisiasi-ulang`, {
                    state: {
                      atmId: item.id,
                      atmName: item.name,
                      atmLocation: item.location,
                      saldo: item.saldo,
                    },
                  })
                }
              />
            ),
          idComponent: (
            <label
              className='id-dashboard'
              onClick={() =>
                navigate(`/atm/${item.id}`, { state: { ...item } })
              }
            >
              <div style={{ color: '#4991F2' }}>{item.id}</div>
            </label>
          ),
          name: item.name,
          location: item.location,
          saldo: formatRupiah(item.saldo, '.'),
        };
      }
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
          onClick: () =>
            setTableConfig((prevState) => ({ ...prevState, sort: 'atm_id' })),
        },
        {
          name: 'Terminal ID',
          style: { width: 100 },
        },
        {
          name: 'ATM',
          style: { width: '30%' },
        },
        {
          name: 'Lokasi',
          style: { width: 550 },
        },
        {
          name: 'Saldo Awal',
          style: { width: 350 },
        },
      ],
    ];
    return cols;
  }, [profile.roleId]);

  return (
    <div className='row'>
      <Loader show={isLoading} />
      <div className='col-12'>
        <h3 className='title-dashboard'>Total ATM</h3>
        <Table
          columns={columns}
          data={formatTable(atmData.atm)}
          useHeader={true}
          useFooter={true}
          rightHeaderComponent={
            <div style={{ display: 'flex', alignItems: 'center' }}></div>
          }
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

export default DashboardAtm;
