import { RefObject } from 'react';
import TextInput from '../../../components/textInput/TextInput';
import Button from '../../../components/button/Button';
import Dropdown from '../../../components/dropdown/Dropdown';
import { DropdownAutoComplete } from '../../../components/dropdownAutoComplete';

interface FieldState {
  value: string;
  touched: boolean;
  valid: boolean;
  isShow?: boolean;
  error: string;
}

interface Option {
  value: any;
  name: string;
}

interface UserFormFieldsProps {
  textInputRef: RefObject<HTMLDivElement>;
  id: any;
  name: FieldState;
  email: FieldState;
  phone: FieldState;
  password: FieldState;
  confirmPassword: FieldState;
  role: Option;
  roleOptions: Option[];
  branchData: Option[];
  branchId: Option[];
  seedData: any;
  onChangeInput: (
    value: string,
    identifier: string,
    equalObject: any,
    targetEqualId?: string
  ) => void;
  onChangeRole: (value: any) => void;
  onChangeBranchId: (value: any) => void;
  onTogglePassword: () => void;
  onToggleConfirmPassword: () => void;
  setPassword: (updater: (prev: any) => any) => void;
  setConfirmPassword: (updater: (prev: any) => any) => void;
  onSubmit: () => void;
}

const UserFormFields = ({
  textInputRef,
  id,
  name,
  email,
  phone,
  password,
  confirmPassword,
  role,
  roleOptions,
  branchData,
  branchId,
  seedData,
  onChangeInput,
  onChangeRole,
  onChangeBranchId,
  onTogglePassword,
  onToggleConfirmPassword,
  setPassword,
  setConfirmPassword,
  onSubmit,
}: UserFormFieldsProps) => {
  return (
    <div className='col-12'>
      <div className='row' style={{ marginBottom: 20 }}>
        <div className='col-6' ref={textInputRef}>
          <TextInput
            className='input_nama'
            label='Nama User'
            placeholder='Nama User'
            value={name.value}
            valid={name.valid}
            touched={name.touched}
            messageerror={name.error}
            onChange={(e: any) => onChangeInput(e.target.value, 'name', null)}
            style={{ fontSize: '16px', paddingTop: '2px', paddingBottom: '2px' }}
          />
        </div>
        <div className='col-6'>
          <div className='textinput-label textinput-label-input-user'>Peran</div>
          <Dropdown
            className='input_peran'
            containerStyle={{ width: '100%' }}
            style={{
              width: textInputRef.current
                ? textInputRef.current.clientWidth - 30
                : 182,
            }}
            styleValue={{ padding: '8px 10px' }}
            value={role}
            options={roleOptions}
            onChange={(value: any) => onChangeRole(value)}
          />
        </div>
      </div>
      <div className='row' style={{ marginBottom: 20 }}>
        <div className='col-6'>
          <TextInput
            className='input_email'
            label='Email'
            placeholder='Email User'
            type='email'
            value={email.value}
            valid={email.valid}
            touched={email.touched}
            messageerror={email.error}
            onChange={(e: any) => onChangeInput(e.target.value, 'email', null)}
            style={{ fontSize: '16px', paddingTop: '2px', paddingBottom: '2px' }}
          />
        </div>
        <div className='col-6'>
          <TextInput
            className='input_noTelp'
            label='Nomor Telepon'
            placeholder='Nomor Telepon'
            type='number'
            value={phone.value}
            valid={phone.valid}
            touched={phone.touched}
            messageerror={phone.error}
            onChange={(e: any) => onChangeInput(e.target.value, 'phone', null)}
            style={{ fontSize: '16px', paddingTop: '2px', paddingBottom: '2px' }}
          />
        </div>
      </div>
      <div className='row' style={{ marginBottom: 20 }}>
        <div className='col-6'>
          <TextInput
            className='input_password'
            label='Password'
            placeholder='Password'
            type={password.isShow ? 'default' : 'password'}
            value={password.value}
            valid={password.valid}
            touched={password.touched}
            messageerror={password.error}
            onChange={(e: any) => {
              onChangeInput(e.target.value, 'password', null, 'confirmPassword');
              if (seedData?.user_id) {
                if (e.target.value === '') {
                  setPassword((prev) => ({
                    ...prev,
                    touched: false,
                    value: '',
                    valid: true,
                  }));
                  if (confirmPassword.value === '') {
                    setConfirmPassword((prev) => ({
                      ...prev,
                      touched: false,
                      value: '',
                      valid: true,
                    }));
                  }
                } else {
                  if (confirmPassword.value === '') {
                    setConfirmPassword((prev) => ({
                      ...prev,
                      touched: false,
                      value: '',
                      valid: false,
                    }));
                  }
                }
              }
            }}
            style={{ fontSize: '16px', paddingTop: '2px', paddingBottom: '2px' }}
            righticon={
              <div className='textinput-hide-show-btn' onClick={onTogglePassword}>
                {password.isShow ? 'hide' : 'show'}
              </div>
            }
          />
        </div>
        <div className='col-6'>
          <TextInput
            className='input_konfirmasiPassword'
            label='Konfirmasi Password'
            placeholder='Konfirmasi Password'
            type={confirmPassword.isShow ? 'default' : 'password'}
            value={confirmPassword.value}
            valid={confirmPassword.valid}
            touched={confirmPassword.touched}
            messageerror={confirmPassword.error}
            onChange={(e: any) => {
              onChangeInput(e.target.value, 'confirmPassword', password);
              if (seedData?.user_id) {
                if (e.target.value === '') {
                  if (password.value === '') {
                    setConfirmPassword((prev) => ({
                      ...prev,
                      touched: false,
                      value: '',
                      valid: true,
                    }));
                  } else {
                    setConfirmPassword((prev) => ({
                      ...prev,
                      touched: true,
                      value: '',
                      valid: false,
                    }));
                  }
                }
              }
            }}
            style={{ fontSize: '16px', paddingTop: '2px', paddingBottom: '2px' }}
            righticon={
              <div
                className='textinput-hide-show-btn'
                onClick={onToggleConfirmPassword}
              >
                {confirmPassword.isShow ? 'hide' : 'show'}
              </div>
            }
          />
        </div>
      </div>
      <div className='row' style={{ marginBottom: 20 }}>
        <div className='col-6'>
          <div className='textinput-label textinput-label-input-user'>Cabang</div>
          <DropdownAutoComplete
            onChange={(val: any) => onChangeBranchId(val)}
            option={branchData as any}
            multiple
            value={branchId as any}
            placeholder='Pilih Cabang'
          />
        </div>
      </div>
      <div style={{ borderBottom: '1px solid #E4E7EB' }} />
      <div className='col-12 btn-container-input-user'>
        <Button
          disabled={
            !name.valid ||
            !email.valid ||
            !password.valid ||
            !phone.valid ||
            !confirmPassword.valid
          }
          title={id ? 'Simpan Perubahan' : 'Tambahkan'}
          onClick={onSubmit}
        />
      </div>
    </div>
  );
};

export default UserFormFields;
