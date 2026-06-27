import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import '../styles/informasi-akun.css';
import TextInput from '../../../components/textInput/TextInput';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import validationInput from '../../../helpers/validationInput';
import { useChangeProfile, useChangePassword } from '../api/useProfileMutations';

interface PasswordField {
  value: string;
  label: string;
  valid: boolean;
  touched: boolean;
  isShow: boolean;
  error: string;
  validation: Record<string, any>;
}

interface AlertState {
  show: boolean;
  message?: string;
  isError?: boolean;
}

const initialOldPassword = (): PasswordField => ({
  value: '',
  label: 'Kata Sandi Lama',
  valid: false,
  touched: false,
  isShow: false,
  error: '',
  validation: {
    isRequired: true,
  },
});

const initialNewPassword = (): PasswordField => ({
  value: '',
  label: 'Kata Sandi Baru',
  valid: false,
  touched: false,
  isShow: false,
  error: '',
  validation: {
    isRequired: true,
    minLength: 8,
    upperCaseRequired: true,
    lowerCaseRequired: true,
    numberRequired: true,
    symbolRequired: true,
  },
});

const initialConfirmNewPassword = (): PasswordField => ({
  value: '',
  label: 'Konfirmasi Kata Sandi Baru',
  valid: false,
  touched: false,
  isShow: false,
  error: '',
  validation: {
    isRequired: true,
    equalTo: true,
  },
});

const InformasiAkun = () => {
  const profile = useSelector((state: any) => state.auth.profile);
  const changeProfileMutation = useChangeProfile();
  const changePasswordMutation = useChangePassword();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [oldPassword, setOldPassword] = useState<PasswordField>(
    initialOldPassword
  );
  const [newPassword, setNewPassword] = useState<PasswordField>(
    initialNewPassword
  );
  const [confirmNewPassword, setConfirmNewPassword] = useState<PasswordField>(
    initialConfirmNewPassword
  );
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
  }, [profile.name, profile.email, profile.phone]);

  const onChangeProfile = async () => {
    setLoading(true);
    try {
      const response = await changeProfileMutation.mutateAsync({
        name,
        email,
        phone,
      });
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
      });
    } catch (error: any) {
      setName(profile.name);
      setEmail(profile.email);
      setPhone(profile.phone);
      setLoading(false);
      setAlert({
        show: true,
        message: error.message,
        isError: true,
      });
    }
  };

  const onChangePassword = async () => {
    setLoading(true);
    try {
      const response = await changePasswordMutation.mutateAsync({
        oldPassword: oldPassword.value,
        password: newPassword.value,
        confirmPassword: confirmNewPassword.value,
      });
      setOldPassword(initialOldPassword());
      setNewPassword(initialNewPassword());
      setConfirmNewPassword(initialConfirmNewPassword());
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
      });
    } catch (error: any) {
      setLoading(false);
      setAlert({
        show: true,
        message: error.message,
        isError: true,
      });
    }
  };

  const fields: Record<
    string,
    [PasswordField, (f: PasswordField) => void]
  > = {
    oldPassword: [oldPassword, setOldPassword],
    newPassword: [newPassword, setNewPassword],
    confirmNewPassword: [confirmNewPassword, setConfirmNewPassword],
  };

  const onChangeInput = (
    value: string,
    identifier: string,
    equalObject: any,
    targetEqualId: string | null
  ) => {
    const [field, setField] = fields[identifier];
    const validation = validationInput(value, field.validation, equalObject);
    setField({
      ...field,
      valid: validation.valid,
      touched: true,
      error: validation.messageError,
      value: value,
    });
    if (targetEqualId && fields[targetEqualId][0].touched) {
      const [targetField, setTargetField] = fields[targetEqualId];
      const object = {
        ...field,
        value: value,
      };
      const validationTargetEqual = validationInput(
        targetField.value,
        targetField.validation,
        object
      );
      setTargetField({
        ...targetField,
        valid: validationTargetEqual.valid,
        error: validationTargetEqual.messageError,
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
      />
      <div className='row'>
        <div className='col-8 col-sm-12'>
          <Card>
            <div className='col-12'>
              <h4
                style={{
                  marginBottom: 20,
                  fontSize: '18px',
                  fontFamily: 'Inter',
                }}
              >
                Informasi Akun
              </h4>
              <TextInput
                className='input_nama'
                label='Nama Lengkap'
                value={name}
                onChange={(e: any) => setName(e.target.value)}
                style={{
                  fontSize: '16px',
                  paddingTop: '2px',
                  paddingBottom: '2px',
                }}
              />
              <div className='row' style={{ marginTop: 20 }}>
                <div className='col-6'>
                  <TextInput
                    className='input_email'
                    label='Email'
                    readOnly
                    value={email}
                    style={{
                      fontSize: '16px',
                      paddingTop: '2px',
                      paddingBottom: '2px',
                    }}
                  />
                </div>
                <div className='col-6'>
                  <TextInput
                    className='input_noHp'
                    label='Nomor Telepon'
                    type='number'
                    value={phone}
                    onChange={(e: any) => setPhone(e.target.value)}
                    style={{
                      fontSize: '16px',
                      paddingTop: '2px',
                      paddingBottom: '2px',
                    }}
                  />
                </div>
                <div
                  className='col-6'
                  style={{ marginTop: 10, marginBottom: 20 }}
                >
                  <Button
                    className='btn_simpanInformasiAkun'
                    title='Simpan Perubahan'
                    onClick={onChangeProfile}
                  />
                </div>
              </div>
              <div style={{ borderBottom: '1px solid #E4E7EB' }} />
            </div>
            <div className='col-12'>
              <h4
                style={{
                  marginBottom: 20,
                  marginTop: 20,
                  fontSize: '18px',
                  fontFamily: 'Inter',
                }}
              >
                Ubah Kata Sandi
              </h4>
              <TextInput
                className='input_oldPassword'
                label={oldPassword.label}
                placeholder='Kata Sandi Lama'
                type={oldPassword.isShow ? 'default' : 'password'}
                value={oldPassword.value}
                valid={oldPassword.valid}
                touched={oldPassword.touched}
                messageerror={oldPassword.error}
                onChange={(e: any) =>
                  onChangeInput(e.target.value, 'oldPassword', null, null)
                }
                style={{
                  fontSize: '16px',
                  paddingTop: '2px',
                  paddingBottom: '2px',
                }}
                righticon={
                  <div
                    className='textinput-hide-show-btn'
                    onClick={() =>
                      setOldPassword((prev) => ({
                        ...prev,
                        isShow: !prev.isShow,
                      }))
                    }
                  >
                    {oldPassword.isShow ? 'hide' : 'show'}
                  </div>
                }
              />
              <div className='row' style={{ marginTop: 20 }}>
                <div className='col-6'>
                  <TextInput
                    className='input_newPassword'
                    label={newPassword.label}
                    placeholder='Kata Sandi Baru'
                    type={newPassword.isShow ? 'default' : 'password'}
                    value={newPassword.value}
                    valid={newPassword.valid}
                    touched={newPassword.touched}
                    messageerror={newPassword.error}
                    onChange={(e: any) =>
                      onChangeInput(
                        e.target.value,
                        'newPassword',
                        null,
                        'confirmNewPassword'
                      )
                    }
                    style={{
                      fontSize: '16px',
                      paddingTop: '2px',
                      paddingBottom: '2px',
                    }}
                    righticon={
                      <div
                        className='textinput-hide-show-btn'
                        onClick={() =>
                          setNewPassword((prev) => ({
                            ...prev,
                            isShow: !prev.isShow,
                          }))
                        }
                      >
                        {newPassword.isShow ? 'hide' : 'show'}
                      </div>
                    }
                  />
                </div>
                <div className='col-6'>
                  <TextInput
                    className='input_konfirmasiNewPassword'
                    label={confirmNewPassword.label}
                    placeholder='Konfirmasi Kata Sandi Baru'
                    type={confirmNewPassword.isShow ? 'default' : 'password'}
                    value={confirmNewPassword.value}
                    valid={confirmNewPassword.valid}
                    touched={confirmNewPassword.touched}
                    messageerror={confirmNewPassword.error}
                    onChange={(e: any) =>
                      onChangeInput(
                        e.target.value,
                        'confirmNewPassword',
                        newPassword,
                        null
                      )
                    }
                    style={{
                      fontSize: '16px',
                      paddingTop: '2px',
                      paddingBottom: '2px',
                    }}
                    righticon={
                      <div
                        className='textinput-hide-show-btn'
                        onClick={() =>
                          setConfirmNewPassword((prev) => ({
                            ...prev,
                            isShow: !prev.isShow,
                          }))
                        }
                      >
                        {confirmNewPassword.isShow ? 'hide' : 'show'}
                      </div>
                    }
                  />
                </div>
                <div
                  className='col-6'
                  style={{ marginTop: 10, marginBottom: 10 }}
                >
                  <Button
                    disabled={
                      !oldPassword.valid ||
                      !newPassword.valid ||
                      !confirmNewPassword.valid
                    }
                    className='btn_simpanUbahKataSandi'
                    title='Ubah Kata Sandi'
                    onClick={onChangePassword}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InformasiAkun;
