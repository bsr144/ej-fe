import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import ButtonTab from '../../../components/buttontab/ButtonTab';
import InformasiAkun from './InformasiAkun';
import Sistem from '../components/Sistem';
import PengaturanNotifikasi from '../components/PengaturanNotifikasi';
import Peran from '../components/Peran';
import Audit from '../components/Audit';
import AksesMenu from '../components/AksesMenu';
import { changePage } from '../../../redux/actions/config';
import { changeFirstLoggedIn } from '../../../redux/actions/auth';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

const Konfigurasi = () => {
  useDocumentTitle('Konfigurasi');
  const dispatch = useDispatch();
  const screen = useSelector((state: any) => state.config.pages.konfigurasi);
  const isFirstLoggedIn = useSelector(
    (state: any) => state.auth.isFirstLoggedIn
  );

  useEffect(() => {
    if (isFirstLoggedIn) {
      dispatch(changeFirstLoggedIn());
    }
  }, [isFirstLoggedIn, dispatch]);

  const getPage = (current: string) => {
    switch (current) {
      case 'akun': {
        return <InformasiAkun />;
      }
      case 'sistem': {
        return <Sistem />;
      }
      case 'notifikasi': {
        return <PengaturanNotifikasi />;
      }
      case 'peran': {
        return <Peran />;
      }
      case 'audit': {
        return <Audit />;
      }
      case 'aksesMenu': {
        return <AksesMenu />;
      }
      default: {
        return <InformasiAkun />;
      }
    }
  };

  return (
    <div>
      <h2 className='page-header' style={{ marginBottom: 20 }}>
        Konfigurasi
      </h2>
      <div className='row'>
        <div className='col-12'>
          <div
            style={{
              paddingBottom: 10,
              borderBottom: '1px solid #E4E7EB',
              marginBottom: 20,
            }}
          >
            <ButtonTab
              className='menu_akun'
              style={{ marginRight: 10 }}
              title='Akun'
              active={screen === 'akun'}
              onPress={() => dispatch(changePage('konfigurasi', 'akun'))}
            />
            {/* <ButtonTab
                            className="menu_system"
                            style={{marginRight: 10}}
                            title="Sistem"
                            active={screen === 'sistem'}
                            onPress={() => dispatch(changePage('konfigurasi', 'sistem'))}
                        />
                        <ButtonTab
                            className="menu_pengaturanNotif"
                            style={{marginRight: 10}}
                            title="Pengaturan Notifikasi"
                            active={screen === 'notifikasi'}
                            onPress={() => dispatch(changePage('konfigurasi', 'notifikasi'))}
                        /> */}
            {/* <ButtonTab
                            className="menu_peran"
                            style={{marginRight: 10}}
                            title="Peran"
                            active={screen === 'peran'}
                            onPress={() => dispatch(changePage('konfigurasi', 'peran'))}
                        /> */}
            <ButtonTab
              className='menu_audit'
              style={{ marginRight: 10 }}
              title='Audit Trail'
              active={screen === 'audit'}
              onPress={() => dispatch(changePage('konfigurasi', 'audit'))}
            />
            <ButtonTab
              className='menu_akses'
              style={{ marginRight: 10 }}
              title='Akses Menu'
              active={screen === 'aksesMenu'}
              onPress={() => dispatch(changePage('konfigurasi', 'aksesMenu'))}
            />
          </div>
        </div>
        {getPage(screen)}
      </div>
    </div>
  );
};

export default Konfigurasi;
