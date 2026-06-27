import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Table from '../../../components/table/Table';
import Loader from '../../../components/loader/Loader';
import Button from '../../../components/button/Button';
import Dropdown from '../../../components/dropdown/Dropdown';
import { formatDisplayDate } from '../../../helpers/functionFormat';
import Alert from '../../../components/alert/Alert';
import { ReactComponent as DeleteSvg } from '../../../assets/icons/trash.svg';
import { ReactComponent as EditSvg } from '../../../assets/icons/pencil.svg';
import { useUserList, useRoleList, useDeleteUser } from '../api/useUsers';

interface RoleOption {
  value: any;
  name: string;
}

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
  noImg?: boolean;
  buttonText?: string;
  buttonText2?: string;
  onBtnPress?: (() => void) | null;
  onBackPress?: (() => void) | null;
}

const UserList = () => {
  const navigate = useNavigate();
  const deleteUser = useDeleteUser();

  const [role, setRole] = useState<RoleOption>({
    value: null,
    name: 'Peran: Semua',
  });
  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'name',
    limit: 10,
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const userData = useUserList({
    page: tableConfig.page,
    limit: tableConfig.limit,
    keyword: tableConfig.search,
    sort: tableConfig.sort,
    roleId: role.value ? parseInt(role.value) : null,
  });
  const roleData = useRoleList();

  const prevRoleRef = useRef(role);

  useEffect(() => {
    if (userData.isError) {
      setLoading(false);
      setAlert((prev) => ({
        ...prev,
        show: true,
        message: (userData.error as Error)?.message ?? 'Internal Server Error',
        isError: true,
      }));
    } else if (userData.isSuccess) {
      setLoading(false);
    }
  }, [userData.isError, userData.isSuccess, userData.error]);

  // mirror componentDidUpdate: role change resets to page 1 / empty search
  useEffect(() => {
    if (prevRoleRef.current !== role) {
      prevRoleRef.current = role;
      setLoading(true);
      setTableConfig((prevState) => ({
        ...prevState,
        page: 1,
        search: '',
      }));
    }
  }, [role]);

  const formatTable = (data: any[]) => {
    const newUserList = data.map((item) => {
      return {
        id: item.user_id,
        user: item.name,
        peran: item.role_name,
        email: item.email,
        telp: item.phone,
        lastUpdate: formatDisplayDate(item.created_at),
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
                className='action_deleteUser'
                title={<DeleteSvg role='img' aria-label='Hapus' />}
                onClick={() => handleDeleteAction(item?.user_id)}
              />
              <Button
                style={{ marginLeft: 20, paddingTop: 10, paddingBottom: 10 }}
                className='action_editUser'
                title={<EditSvg role='img' aria-label='Ubah' />}
                onClick={() =>
                  navigate('/edit-user', {
                    state: { type: 'Edit', data: item },
                  })
                }
              />
            </div>
          </div>
        ),
      };
    });

    return newUserList;
  };

  const handleDeleteAction = (userId: string) => {
    setAlert({
      show: true,
      message: 'Apa anda yakin ingin menghapus user ini ?',
      noImg: true,
      buttonText: 'Hapus',
      buttonText2: 'Batal',
      onBtnPress: () => onDeleteUser(userId),
    });
  };

  const onResetData = () => {
    setTableConfig((prevState) => ({
      ...prevState,
      page: 1,
      limit: 10,
      search: '',
    }));
    setAlert((prev) => ({ ...prev, show: false }));
  };

  const onDeleteUser = async (userId: string) => {
    setAlert((prev) => ({ ...prev, show: false }));
    setLoading(true);

    const response = await deleteUser.mutateAsync(userId);

    setLoading(false);
    setAlert({
      show: true,
      message: response.message,
      onBackPress: () => onResetData(),
      onBtnPress: () => onResetData(),
    });
  };

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = identifier === 'search' ? 1 : page;
      return { ...prevState, [identifier]: value, page: page };
    });
  };

  const formatDropdownRole = (data: any[]) => {
    let listRole = [{ value: 'all', name: 'Peran: Semua' }];
    if (!data) {
      return listRole;
    }
    const roles = data.map((r) => {
      return {
        value: r.role_id,
        name: `Peran: ${r.name}`,
      };
    });
    return [...listRole, ...roles];
  };

  const columns = [
    {
      name: 'Nama User',
      style: { width: 250 },
    },
    {
      name: 'Peran',
      style: { width: 200 },
    },
    {
      name: 'Email',
      style: { width: 350 },
    },
    {
      name: 'Telepon',
      style: { width: 150 },
    },
    {
      name: 'Terakhir Diperbarui',
      style: { width: 200 },
    },
    {
      name: 'Action',
      style: { width: 50 },
    },
  ];

  return (
    <div className='col-12'>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        isError={alert.isError}
        noImg={alert.noImg}
        message={alert.message}
        buttonText={alert.buttonText}
        buttonText2={alert.buttonText2}
        onBtnPress={alert.onBtnPress}
        onBackPress={alert.onBackPress}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
      />
      <div className='row'>
        <div className='col-12'>
          <Table
            columns={columns}
            data={formatTable(userData.data.data)}
            useHeader
            useFooter
            rightHeaderComponent={
              <div style={{ display: 'flex' }}>
                <Dropdown
                  style={{ width: '210px' }}
                  value={role}
                  options={formatDropdownRole(roleData.data.data)}
                  onChange={(value: any) => setRole(value)}
                />
                <Button
                  className='action_addUser'
                  style={{
                    padding: '12px 20px 12px 20px',
                    marginLeft: '10px',
                  }}
                  title='Tambah User'
                  onClick={() => navigate('/add-user')}
                />
              </div>
            }
            tableConfig={tableConfig}
            onChange={onChangeTable}
            meta={userData.data.meta}
          />
        </div>
      </div>
    </div>
  );
};

export default UserList;
