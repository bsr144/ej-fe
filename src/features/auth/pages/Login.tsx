import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../../pages/auth/login/login.css';
import { ReactComponent as MailSvg } from '../../../assets/icons/mail.svg';
import { ReactComponent as LockSvg } from '../../../assets/icons/lock.svg';
import Button from '../../../components/button/Button';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import { useLoginMutation } from '../api/useLoginMutation';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
}

const Login = () => {
  useDocumentTitle('Masuk');
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const loading = loginMutation.isPending;

  const onSubmitHandler = async () => {
    try {
      const profile = await loginMutation.mutateAsync({ email, password });
      if (profile.roleId === 3) {
        navigate('/configuration', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      setAlert({
        show: true,
        message: error instanceof Error ? error.message : 'Internal Server Error',
        isError: true,
      });
    }
  };

  return (
    <div className='container-login'>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        isError={alert.isError}
        message={alert.message}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
      />
      <div className='logo-container-login'></div>
      <div className='row col-4 col-xm-5 col-xs-6 col-md-6 col-sm-10 card-login'>
        <img
          className='logo-login'
          src={
            new URL(
              '../../../assets/images/company-logo_2.png',
              import.meta.url
            ).href
          }
          alt='Sample Bank'
        />
        <div className='title-login'>Login ke akun Anda</div>
        <span className='subtitle-login'>
          Selamat Datang! Silakan lengkapi data Anda
        </span>
        <div className='input-container-login'>
          <div className='icon-container-login'>
            <MailSvg />
          </div>
          <input
            className='input-text-login input_email'
            placeholder='Email'
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className='input-container-login'>
          <div className='icon-container-login'>
            <LockSvg />
          </div>

          <input
            className='input-text-login input_password'
            placeholder='Password'
            type={isShowPassword ? 'default' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className='container-hide-show-login'>
            <div
              className='hide-show-login'
              onClick={() => setIsShowPassword(!isShowPassword)}
            >
              {isShowPassword ? 'Hide' : 'Show'}
            </div>
          </div>
        </div>
        <Button
          style={{ padding: '12px 0' }}
          className='btn-login btn_masuk'
          title='Masuk'
          onClick={onSubmitHandler}
          disabled={!password || !email}
        />
      </div>
    </div>
  );
};

export default Login;
