import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/button/Button';
import Table from '../../../components/table/Table';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import { useAtmList } from '../api/useAtmList';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
}

const ATM = () => {
  const navigate = useNavigate();

  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'atm_id',
    limit: 10,
  });
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const { data: atmData, isLoading, isError, error } = useAtmList({
    page: tableConfig.page,
    limit: tableConfig.limit,
    keyword: tableConfig.search,
    sort: tableConfig.sort,
  });

  useEffect(() => {
    if (isError) {
      setAlert({
        show: true,
        message: (error as Error)?.message ?? 'Internal Server Error',
        isError: true,
      });
    }
  }, [isError, error]);

  const formatTable = (data: any[]) => {
    const newAtmList = data.map((item) => {
      return {
        id: item.id,
        idComponent: item.id,
        atm_label: item.atm_label,
        name: item.name,
        location: item.location,
        merk: item.merk ? item.merk : '-',
        aksi: (
          <Button
            className='btn-default'
            title='Lihat Detail'
            onClick={() =>
              navigate(`/atm/${item.id}`, {
                state: {
                  id: item.id,
                  atm_label: item.atm_label,
                  name: item.name,
                  location: item.location,
                  merk: item.merk ? item.merk : '-',
                  description: item.description,
                  saldoAktif: item.balance,
                  lastIsiUlang: '1 feb 2021',
                },
              })
            }
          />
        ),
      };
    });

    return newAtmList;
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
      name: 'ID ATM',
      style: { width: 150 },
      onClick: () =>
        setTableConfig((prevState) => ({
          ...prevState,
          sort: prevState.sort === 'atm_id' ? '-atm_id' : 'atm_id',
        })),
    },
    {
      name: 'Terminal ID',
      style: { width: 150 },
      onClick: () =>
        setTableConfig((prevState) => ({
          ...prevState,
          sort: prevState.sort === 'atm_label' ? '-atm_label' : 'atm_label',
        })),
    },
    {
      name: 'ATM',
      style: { width: 300 },
      onClick: () =>
        setTableConfig((prevState) => ({
          ...prevState,
          sort: prevState.sort === 'name' ? '-name' : 'name',
        })),
    },
    {
      name: 'Lokasi',
      style: { width: 350 },
      onClick: () =>
        setTableConfig((prevState) => ({
          ...prevState,
          sort: prevState.sort === 'location' ? '-location' : 'location',
        })),
    },
    {
      name: 'Merek',
      style: { width: 200 },
      onClick: () =>
        setTableConfig((prevState) => ({
          ...prevState,
          sort: prevState.sort === 'merk' ? '-merk' : 'merk',
        })),
    },
    {
      name: 'Aksi',
      style: { width: 150, textAlign: 'center' },
    },
  ];

  return (
    <div className='col-12'>
      <Loader show={isLoading} />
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
            data={formatTable(atmData.atm)}
            useHeader
            useFooter
            rightHeaderComponent={
              <div style={{ display: 'flex' }}>
                <Button
                  className='action_addAtm'
                  style={{ padding: '12px 20px 12px 20px', marginLeft: '10px' }}
                  title='Tambah ATM'
                  onClick={() => navigate('/add-atm')}
                />
              </div>
            }
            tableConfig={tableConfig}
            onChange={onChangeTable}
            meta={atmData.meta}
          />
        </div>
      </div>
    </div>
  );
};

export default ATM;
