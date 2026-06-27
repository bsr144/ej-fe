import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/button/Button';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import Table from '../../../components/table/Table';
import { ReactComponent as DeleteSvg } from '../../../assets/icons/trash.svg';
import { ReactComponent as EditSvg } from '../../../assets/icons/pencil.svg';
import Modal from '../../../components/modal/Modal';
import { useBranchList, useDeleteBranch } from '../api/useBranches';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

interface ModalState {
  show: boolean;
  body: any;
}

interface AlertState {
  show: boolean;
  message?: string;
  isError?: boolean;
  onBtnPress?: (() => void) | null;
  onBackPress?: (() => void) | null;
}

const BranchList = () => {
  const navigate = useNavigate();
  const deleteBranch = useDeleteBranch();

  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'name',
    limit: 10,
  });
  const [modal, setModal] = useState<ModalState>({ show: false, body: null });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const branchData = useBranchList({
    page: tableConfig.page,
    limit: tableConfig.limit,
    keyword: tableConfig.search,
    sort: tableConfig.sort,
  });

  useEffect(() => {
    if (branchData.isError) {
      setLoading(false);
      setAlert((prev) => ({
        ...prev,
        show: true,
        message:
          (branchData.error as Error)?.message ?? 'Internal Server Error',
        isError: true,
      }));
    } else if (branchData.isSuccess) {
      setLoading(false);
    }
  }, [branchData.isError, branchData.isSuccess, branchData.error]);

  const formatTable = (data: any[]) => {
    return data?.map((item) => {
      return {
        id: item?.id,
        idComponent: item.code,
        name: item.name,
        location: item.location,
        action: (
          <div
            style={{
              alignItems: 'center',
              justifyItems: 'center',
              textAlign: 'center',
            }}
          >
            <div>
              <Button
                className='action_addUser'
                title={<DeleteSvg />}
                onClick={() => {
                  setModal({ show: true, body: item });
                }}
              />
              <Button
                style={{ marginLeft: 20, paddingTop: 10, paddingBottom: 10 }}
                className='action_addUser'
                title={<EditSvg />}
                onClick={() => navigate('/add-branch', { state: { type: 'Edit' } })}
              />
            </div>
          </div>
        ),
      };
    });
  };

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = identifier === 'search' ? 1 : page;
      return { ...prevState, [identifier]: value, page: page };
    });
  };

  const onDeleteBranch = async () => {
    setLoading(true);
    try {
      const response = await deleteBranch.mutateAsync(modal?.body?.id);
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
        onBtnPress: () => navigate(-1),
        onBackPress: () => navigate(-1),
      });
      setModal({ show: false, body: null });
      branchData.refetch();
    } catch (error: any) {
      setModal({ show: false, body: null });
      setLoading(false);
      setAlert({
        show: true,
        message: error.message,
        isError: true,
        onBtnPress: null,
        onBackPress: null,
      });
    }
  };

  const columns = [
    {
      name: 'Kode Cabang',
      style: { width: 150 },
      onClick: () =>
        setTableConfig((prevState) => ({
          ...prevState,
          sort: prevState.sort === 'location' ? '-location' : 'location',
        })),
    },
    {
      name: 'Nama Cabang',
      style: { width: 200 },
      onClick: () =>
        setTableConfig((prevState) => ({
          ...prevState,
          sort: prevState.sort === 'merk' ? '-merk' : 'merk',
        })),
    },
    {
      name: 'Keterangan Lokasi',
      style: { width: 350 },
      onClick: () =>
        setTableConfig((prevState) => ({
          ...prevState,
          sort: prevState.sort === 'merk' ? '-merk' : 'merk',
        })),
    },
    {
      name: 'Aksi',
      style: { width: 100, textAlign: 'center' },
    },
  ];

  return (
    <div className='col-12'>
      <Loader show={loading} />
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
            data={formatTable(branchData.data.branch) ?? []}
            useHeader
            useFooter
            rightHeaderComponent={
              <div style={{ display: 'flex' }}>
                <Button
                  className='action_addAtm'
                  style={{ padding: '12px 20px 12px 20px', marginLeft: '10px' }}
                  title='Tambah Cabang'
                  onClick={() => navigate('/add-branch', { state: { type: 'Tambah' } })}
                />
              </div>
            }
            tableConfig={tableConfig}
            onChange={onChangeTable}
            meta={branchData.data.meta}
          />
        </div>
      </div>
      <Modal
        show={modal.show}
        useHeader={false}
        style={{ maxHeight: '550px' }}
        styleHeader={{ border: 'none', marginBottom: 0 }}
        modalClosed={() => setModal({ show: false, body: null })}
      >
        <div style={{ paddingTop: 40, paddingBottom: 30, textAlign: 'center' }}>
          <h3>Apakah anda yakin akan menghapus "Cabang {modal?.body?.name}" ?</h3>
          <div style={{ marginTop: 50, marginBottom: 50 }} />
          <Button
            className='btn-default'
            title={<span style={{ color: '#667AB3' }}>Batal</span>}
            onClick={() => setModal({ show: false, body: null })}
          />
          <Button
            style={{ marginLeft: 20 }}
            title='Hapus'
            onClick={onDeleteBranch}
          />
        </div>
      </Modal>
    </div>
  );
};

export default BranchList;
