import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../../pages/main/branch/InputBranch.css';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import Card from '../../../components/card/Card';
import Button from '../../../components/button/Button';
import Collapsible from '../../../components/Collapsible';
import { ReactComponent as Plus } from '../../../assets/icons/plus.svg';
import Modal from '../../../components/modal/Modal';
import ModalUpdate from '../components/ModalUpdate';
import {
  useBranchTree,
  useCreateBranch,
  useUpdateBranch,
  useDeleteBranch,
} from '../api/useBranches';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface TableConfig {
  search: string;
  sort: string;
  isGroup: boolean;
}

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress: (() => void) | null;
  onBackPress: (() => void) | null;
}

interface ModalState {
  show: boolean;
  type?: string;
  body?: any;
}

const InputBranch = () => {
  useDocumentTitle('Form Cabang');
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state ?? null) as any;

  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const deleteBranch = useDeleteBranch();

  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tableConfig] = useState<TableConfig>({
    search: '',
    sort: 'name',
    isGroup: true,
  });
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
    onBtnPress: null,
    onBackPress: null,
  });
  const [modal, setModal] = useState<ModalState>({
    show: false,
    type: 'Tambah',
    body: null,
  });

  const branchTree = useBranchTree({
    sort: tableConfig.sort,
    isGroup: tableConfig.isGroup,
  });

  const openModal = (type: string, item?: any) => {
    setModal({ show: true, type, body: item });
  };

  const closeModal = () => {
    setModal({ show: false });
  };

  const closeAlert = () => {
    setLoading(false);
    setAlert({
      show: false,
      message: '',
      isError: false,
      onBtnPress: null,
      onBackPress: null,
    });
  };

  useEffect(() => {
    if (branchTree.isError) {
      setLoading(false);
      setAlert((prev) => ({
        ...prev,
        show: true,
        message:
          (branchTree.error as Error)?.message ?? 'Internal Server Error',
        isError: true,
      }));
    } else if (branchTree.isSuccess) {
      setLoading(false);
    }
  }, [branchTree.isError, branchTree.isSuccess, branchTree.error]);

  useEffect(() => {
    if (locationState?.type === 'Edit') {
      setIsEdit(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCreateBranch = async (value: any) => {
    setLoading(true);
    closeModal();
    try {
      const response = await createBranch.mutateAsync({
        code: value.code,
        name: value.name,
        location: value.location,
        rootId: value.rootId ?? null,
      });
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
        onBtnPress: closeAlert,
        onBackPress: closeAlert,
      });
      branchTree.refetch();
    } catch (error: any) {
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

  const onDeleteBranch = async () => {
    setLoading(true);
    try {
      const response = await deleteBranch.mutateAsync(modal?.body?.branch_id);
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
        onBtnPress: closeAlert,
        onBackPress: closeAlert,
      });
      setModal({ show: false, body: null });
      branchTree.refetch();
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

  const onUpdateBranch = async (value: any) => {
    setLoading(true);
    closeModal();
    try {
      const response = await updateBranch.mutateAsync({
        id: value.id,
        code: value.code,
        name: value.name,
        location: value.location,
        rootId: value.rootId ?? null,
      });
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
        onBtnPress: closeAlert,
        onBackPress: closeAlert,
      });
      branchTree.refetch();
    } catch (error: any) {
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

  return (
    <div className='col-12' style={{ marginBottom: 20 }}>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
        onBtnPress={alert.onBtnPress}
        onBackPress={alert.onBackPress}
      />
      <h2 className='title-input-branch'>
        {locationState?.type ?? 'Tambah'} Cabang
      </h2>
      <div className='row'>
        <div className='col-8'>
          <Card>
            <div className='col-12'>
              <div
                className='row row-between padding-vertical-20'
                style={{ paddingBottom: 20 }}
              >
                <h3>Struktur Cabang</h3>
                {!isEdit && (
                  <Button
                    className='btn-default'
                    title={<span style={{ color: '#667AB3' }}>Edit</span>}
                    onClick={() => setIsEdit(true)}
                  />
                )}
              </div>
              {isEdit && (
                <Button
                  style={{ marginBottom: 20 }}
                  title={
                    <div style={{ flexDirection: 'row' }}>
                      <Plus color='white' />
                      <span style={{ marginLeft: 5 }}>Tambah Cabang Baru</span>
                    </div>
                  }
                  onClick={() => openModal('Tambah')}
                />
              )}

              {/*TreeView*/}
              {branchTree.data?.map((v: any, i: number) => {
                return (
                  <Collapsible
                    key={i}
                    isEdit={isEdit}
                    item={v}
                    header={v?.name}
                    child={v?.child}
                    openModal={openModal}
                  />
                );
              })}

              <div style={{ borderBottom: '1px solid #E4E7EB' }} />
              <div className='bottom-content padding-vertical-10'>
                <Button
                  className='btn-default'
                  title={<span style={{ color: '#667AB3' }}>Batal</span>}
                  onClick={() => navigate(-1)}
                />
                <Button style={{ marginLeft: 20 }} title='Simpan' />
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/*Modal add*/}
      <Modal
        show={modal.show}
        useHeader={false}
        style={{ maxHeight: '550px' }}
        styleHeader={{ border: 'none', marginBottom: 0 }}
        modalClosed={closeModal}
      >
        {modal.type === 'Delete' ? (
          <div
            style={{ paddingTop: 40, paddingBottom: 30, textAlign: 'center' }}
          >
            <h3>Apakah anda yakin akan menghapus Cabang ini ?</h3>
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
        ) : (
          <ModalUpdate
            type={modal.type ?? 'Tambah'}
            item={modal.body}
            onClose={closeModal}
            onCreateBranch={onCreateBranch}
            onUpdateBranch={onUpdateBranch}
          />
        )}
      </Modal>
    </div>
  );
};

export default InputBranch;
