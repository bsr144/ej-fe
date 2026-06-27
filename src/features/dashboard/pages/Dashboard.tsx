import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../../../pages/main/dashboard/dashboard.css';

import DashboardAtm from '../components/DashboardAtm';
import DashboardKasusSelisih from '../components/DashboardKasusSelisih';
import DashboardInisiasiUlang from '../components/DashboardInisiasiUlang';
import DashboardRekonsiliasi from '../components/DashboardRekonsiliasi';
import DashboardTidakMengirimLog from '../components/DashboardTidakMengirimLog';
import StatusCard from '../../../components/statuscard/StatusCard';
import { changeFirstLoggedIn, changePage } from '../../../redux/actions';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import { useDashboardSummary } from '../api/useDashboardSummary';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface DropdownOption {
  value: string;
  name: string;
}

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
}

const listMonth = (): DropdownOption[] => [
  { value: '01', name: 'Januari' },
  { value: '02', name: 'Februari' },
  { value: '03', name: 'Maret' },
  { value: '04', name: 'April' },
  { value: '05', name: 'Mei' },
  { value: '06', name: 'Juni' },
  { value: '07', name: 'Juli' },
  { value: '08', name: 'Agustus' },
  { value: '09', name: 'September' },
  { value: '10', name: 'Oktober' },
  { value: '11', name: 'November' },
  { value: '12', name: 'Desember' },
];

const listYear = (): DropdownOption[] => {
  let year = new Date().getFullYear();
  let firstYear = year - 3;
  let years: DropdownOption[] = [];
  years.push({ value: '', name: 'Semua' });
  for (let i = firstYear; i <= year; i++) {
    years.push({ value: i.toString(), name: i.toString() });
  }
  return years;
};

const Dashboard = () => {
  useDocumentTitle('Dashboard');
  const dispatch = useDispatch();
  const profile = useSelector((state: any) => state.auth.profile);
  const isFirstLoggedIn = useSelector((state: any) => state.auth.isFirstLoggedIn);
  const currentScreen = useSelector(
    (state: any) => state.config.pages.dashboard
  );
  const branchId = profile?.branchId;

  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const { data: dashboard, isLoading, isError, error } = useDashboardSummary(
    branchId
  );

  useEffect(() => {
    if (isFirstLoggedIn) {
      dispatch(changeFirstLoggedIn(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isError) {
      setAlert((prevState) => ({
        ...prevState,
        show: true,
        message: (error as Error)?.message ?? 'Internal Server Error',
        isError: true,
      }));
    }
  }, [isError, error]);

  const getScreenComponent = (screen: string) => {
    switch (screen) {
      case 'atm': {
        return <DashboardAtm />;
      }
      case 'inisiasi': {
        return (
          <DashboardInisiasiUlang listMonth={listMonth} listYear={listYear} />
        );
      }
      case 'rekonsiliasi': {
        return (
          <DashboardRekonsiliasi listMonth={listMonth} listYear={listYear} />
        );
      }
      case 'kasus-selisih': {
        return (
          <DashboardKasusSelisih listMonth={listMonth} listYear={listYear} />
        );
      }
      case 'tidak-mengirim-log': {
        return <DashboardTidakMengirimLog />;
      }
      default: {
        return <DashboardAtm />;
      }
    }
  };

  return (
    <div className='page-dashboard'>
      <Loader show={isLoading} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        modalClosed={() => setAlert((prevState) => ({ ...prevState, show: false }))}
      />
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <h2 className='page-header'>Dashboard</h2>
      </div>
      <div className='row d-flex'>
        <div className='col-25 col-sm-6 col-xs-6'>
          <div
            className='btn-status'
            onClick={() => dispatch(changePage('dashboard', 'atm'))}
          >
            <StatusCard
              title='Total ATM'
              count={dashboard.atm}
              active={currentScreen === 'atm'}
              classExtra='menu_totalAtm'
            />
          </div>
        </div>
        <div className='col-25 col-sm-6 col-xs-6'>
          <div
            className='btn-status'
            onClick={() => dispatch(changePage('dashboard', 'inisiasi'))}
          >
            <StatusCard
              title='Inisiasi Isi Ulang'
              count={dashboard.iniasiUlang}
              active={currentScreen === 'inisiasi'}
              classExtra='menu_inisiasiUlang'
            />
          </div>
        </div>
        <div className='col-25 col-sm-6 col-xs-6'>
          <div
            className='btn-status'
            onClick={() => dispatch(changePage('dashboard', 'rekonsiliasi'))}
          >
            <StatusCard
              title='Rekonsiliasi'
              count={dashboard.rekonsiliasi}
              active={currentScreen === 'rekonsiliasi'}
              classExtra='menu_rekonsilasi'
            />
          </div>
        </div>
        <div className='col-25 col-sm-6 col-xs-6'>
          <div
            className='btn-status'
            onClick={() => dispatch(changePage('dashboard', 'kasus-selisih'))}
          >
            <StatusCard
              title='Kasus Selisih'
              count={dashboard.selisih}
              active={currentScreen === 'kasus-selisih'}
              classExtra='menu_kasusSelisih'
            />
          </div>
        </div>
        <div className='col-25 col-sm-6 col-xs-6'>
          <div
            className='btn-status'
            onClick={() =>
              dispatch(changePage('dashboard', 'tidak-mengirim-log'))
            }
          >
            <StatusCard
              title='Tidak Mengirim Log'
              count={dashboard.inactiveAtm}
              active={currentScreen === 'tidak-mengirim-log'}
              classExtra='menu_tidakMengirimLog'
            />
          </div>
        </div>
      </div>
      {getScreenComponent(currentScreen)}
    </div>
  );
};

export default Dashboard;
