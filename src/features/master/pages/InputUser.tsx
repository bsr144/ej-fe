import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../../pages/main/user/input-user.css';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import Card from '../../../components/card/Card';
import Button from '../../../components/button/Button';
import validationInput from '../../../helpers/validationInput';
import {
  useRoleList,
  useCreateUser,
  useEditUser,
  useFindUser,
  useAssignRoleUser,
  useGetRoleUserId,
  useUpdateRoleUser,
} from '../api/useUsers';
import { useBranchAll } from '../api/useBranches';
import UserFormFields from '../components/UserFormFields';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface FieldState {
  value: string;
  label?: string;
  touched: boolean;
  valid: boolean;
  isShow?: boolean;
  validation: any;
  error: string;
}

interface RoleOption {
  value: any;
  name: string;
}

interface BranchOption {
  value: any;
  name: string;
}

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress: (() => void) | null;
  onBackPress: (() => void) | null;
}

const InputUser = () => {
  useDocumentTitle('Form User');
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state ?? null) as any;
  const seedData = locationState?.data ?? null;

  const roleData = useRoleList();
  const branchAll = useBranchAll();
  const createUser = useCreateUser();
  const editUser = useEditUser();
  const findUser = useFindUser();
  const assignRole = useAssignRoleUser();
  const getRoleUserIdMutation = useGetRoleUserId();
  const updateRoleUser = useUpdateRoleUser();

  const textInputRef = useRef<HTMLDivElement>(null);
  const prevIdRef = useRef<any>(null);

  const [id, setId] = useState<any>(seedData?.user_id || null);
  const [name, setName] = useState<FieldState>({
    value: '',
    touched: false,
    valid: !!seedData?.name,
    validation: {
      isRequired: true,
    },
    error: '',
  });
  const [role, setRole] = useState<RoleOption>({ value: 1, name: 'Manajer' });
  const [useRoleId, setUseRoleId] = useState<any>(null);
  const [email, setEmail] = useState<FieldState>({
    value: '',
    touched: false,
    valid: !!seedData?.email,
    validation: {
      isRequired: true,
      isEmail: true,
    },
    error: '',
  });
  const [phone, setPhone] = useState<FieldState>({
    value: '',
    touched: false,
    valid: !!seedData?.phone,
    validation: {
      isRequired: true,
    },
    error: '',
  });
  const [password, setPassword] = useState<FieldState>({
    value: '',
    label: 'Password',
    touched: false,
    valid: !!seedData?.user_id,
    isShow: false,
    validation: {
      isRequired: true,
      minLength: 8,
      upperCaseRequired: true,
      lowerCaseRequired: true,
      numberRequired: true,
      symbolRequired: true,
    },
    error: '',
  });
  const [confirmPassword, setConfirmPassword] = useState<FieldState>({
    value: '',
    touched: false,
    valid: !!seedData?.user_id,
    isShow: false,
    validation: {
      isRequired: true,
      equalTo: true,
    },
    error: '',
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
    onBtnPress: null,
    onBackPress: null,
  });
  const [branchId, setBranchId] = useState<BranchOption[]>([]);

  const getListRole = async () => {
    setLoading(true);
    try {
      const response = await roleData.refetch();
      if (response.error) {
        throw response.error;
      }
      setLoading(false);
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

  const loadBranchList = async () => {
    try {
      const response = await branchAll.refetch();
      if (response.error) {
        throw response.error;
      }
      setLoading(false);
    } catch (error: any) {
      setLoading(false);
      setAlert((prev) => ({
        ...prev,
        show: true,
        message: error.message,
        isError: true,
      }));
    }
  };

  const getUserRoleId = async (userId: string) => {
    try {
      const response = await getRoleUserIdMutation.mutateAsync(userId);
      if (response?.data?.length > 0) {
        setUseRoleId(response?.data[0]?.role_user_id);
      }
    } catch (error: any) {
    }
  };

  const onLoadUser = async (userId: any) => {
    setLoading(true);
    try {
      const response = await findUser.mutateAsync(userId);
      if (response?.meta === 200) {
        let branchArr: BranchOption[] = [];
        if (response?.data?.branches) {
          branchArr = response?.data?.branches?.map(function (obj: any) {
            return { value: obj?.branch_id, name: obj?.name };
          });
        }
        setName((prev) => ({
          ...prev,
          value: response?.data?.name,
          valid: true,
        }));
        setEmail((prev) => ({
          ...prev,
          value: response?.data?.email,
          valid: true,
        }));
        setPhone((prev) => ({
          ...prev,
          value: response?.data?.phone,
          valid: true,
        }));
        setRole({
          value: response?.data?.role?.role_id ?? 1,
          name: response?.data?.role?.name ?? 'Manajer',
        });
        setBranchId(branchArr);
        getUserRoleId(response?.data?.user_id);
      }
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

  // mount: load roles + branches; load user if editing
  useEffect(() => {
    getListRole();
    if (id) {
      onLoadUser(id);
    }
    loadBranchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // mirror componentDidUpdate: id change reloads the user
  useEffect(() => {
    if (prevIdRef.current !== id) {
      prevIdRef.current = id;
      onLoadUser(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const onCreateUser = async () => {
    setLoading(true);
    try {
      const response = await createUser.mutateAsync({
        email: email.value,
        name: name.value,
        phone: phone.value,
        password: password.value,
        branch_id: branchId.map(({ value }) => value),
      });
      if (response.data) {
        await assignRole.mutateAsync({
          userId: response.data.id,
          roleId: role.value,
        });
      }
      setEmail({
        value: '',
        touched: false,
        valid: false,
        validation: {
          isRequired: true,
          isEmail: true,
        },
        error: '',
      });
      setName({
        value: '',
        touched: false,
        valid: false,
        validation: {
          isRequired: true,
        },
        error: '',
      });
      setPhone({
        value: '',
        touched: false,
        valid: false,
        validation: {
          isRequired: true,
        },
        error: '',
      });
      setPassword({
        value: '',
        touched: false,
        valid: false,
        isShow: false,
        validation: {
          isRequired: true,
          minLength: 8,
          upperCaseRequired: true,
          lowerCaseRequired: true,
          numberRequired: true,
          symbolRequired: true,
        },
        error: '',
      });
      setConfirmPassword({
        value: '',
        touched: false,
        valid: false,
        isShow: false,
        validation: {
          isRequired: true,
          equalTo: true,
        },
        error: '',
      });
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
        onBtnPress: () => navigate(-1),
        onBackPress: () => navigate(-1),
      });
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

  const onEditUser = async () => {
    setLoading(true);
    try {
      const response = await editUser.mutateAsync({
        id,
        email: email.value,
        name: name.value,
        phone: phone.value,
        password: password.value,
        branch_id: branchId.map(({ value }) => value),
      });
      if (response?.meta === 202 && useRoleId) {
        await updateRoleUser.mutateAsync({
          id: useRoleId,
          userId: id,
          roleId: role.value,
        });
      }
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
        onBtnPress: () => navigate(-1),
        onBackPress: () => navigate(-1),
      });
    } catch (error: any) {
      setLoading(false);
      setAlert((prev) => ({
        ...prev,
        show: true,
        message: error.message,
        isError: true,
      }));
    }
  };

  const formatDropdownRole = (data: any[]) => {
    if (!data) {
      return [{ value: 1, name: 'Manajer' }];
    }
    return data.map((r) => {
      return {
        value: r.role_id,
        name: r.name,
      };
    });
  };

  const setterFor = (identifier: string) => {
    switch (identifier) {
      case 'name':
        return setName;
      case 'email':
        return setEmail;
      case 'phone':
        return setPhone;
      case 'password':
        return setPassword;
      default:
        return setConfirmPassword;
    }
  };

  const stateFor = (identifier: string): FieldState => {
    switch (identifier) {
      case 'name':
        return name;
      case 'email':
        return email;
      case 'phone':
        return phone;
      case 'password':
        return password;
      default:
        return confirmPassword;
    }
  };

  const onChangeInput = (
    value: string,
    identifier: string,
    equalObject: any,
    targetEqualId?: string
  ) => {
    const current = stateFor(identifier);
    const validation = validationInput(value, current.validation, equalObject);
    setterFor(identifier)((prev) => ({
      ...prev,
      valid: validation.valid,
      touched: true,
      error: validation.messageError,
      value: value,
    }));
    if (targetEqualId && stateFor(targetEqualId).touched) {
      let object = {
        ...current,
        value: value,
      };
      const target = stateFor(targetEqualId);
      const validationTargetEqual = validationInput(
        target.value,
        target.validation,
        object
      );
      setterFor(targetEqualId)((prev) => ({
        ...prev,
        valid: validationTargetEqual.valid,
        error: validationTargetEqual.messageError,
      }));
    }
  };

  const branchData = branchAll.data.map(({ name: branchName, id: branchIdValue }) => ({
    value: branchIdValue,
    name: branchName,
  }));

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
      <div className='row'>
        <div className='col-8'>
          <h4 className='title-input-user'>{id ? 'Edit User' : 'Tambah User'}</h4>
          <Card>
            <UserFormFields
              textInputRef={textInputRef}
              id={id}
              name={name}
              email={email}
              phone={phone}
              password={password}
              confirmPassword={confirmPassword}
              role={role}
              roleOptions={formatDropdownRole(roleData.data.data)}
              branchData={branchData}
              branchId={branchId}
              seedData={seedData}
              onChangeInput={onChangeInput}
              onChangeRole={setRole}
              onChangeBranchId={setBranchId}
              onTogglePassword={() =>
                setPassword((prev) => ({ ...prev, isShow: !prev.isShow }))
              }
              onToggleConfirmPassword={() =>
                setConfirmPassword((prev) => ({ ...prev, isShow: !prev.isShow }))
              }
              setPassword={setPassword}
              setConfirmPassword={setConfirmPassword}
              onSubmit={id ? onEditUser : onCreateUser}
            />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InputUser;
