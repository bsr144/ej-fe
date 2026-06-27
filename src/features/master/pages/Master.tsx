import { useDispatch, useSelector } from 'react-redux';
import ButtonTab from '../../../components/buttontab/ButtonTab';
import UserList from '../components/User';
import ATM from '../components/ATM';
import Branch from '../components/Branch';
import Denominasi from '../components/Denominasi';
import { changePage } from '../../../redux/actions';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

const Master = () => {
  useDocumentTitle('Master');
  const dispatch = useDispatch();
  const screen = useSelector((state: any) => state.config.pages.master);

  const getPage = (current: string) => {
    switch (current) {
      case 'user': {
        return <UserList />;
      }
      case 'atm': {
        return <ATM />;
      }
      case 'denominasi': {
        return <Denominasi />;
      }
      case 'branch': {
        return <Branch />;
      }
      default: {
        return <UserList />;
      }
    }
  };

  return (
    <div style={{ minHeight: '100vh', marginBottom: '150px' }}>
      <h2 className='page-header' style={{ marginBottom: 20 }}>
        Master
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
              className='menu_user'
              style={{ marginRight: 10 }}
              title='User'
              active={screen === 'user'}
              onPress={() => dispatch(changePage('master', 'user'))}
            />
            <ButtonTab
              className='menu_branch'
              style={{ marginRight: 10 }}
              title='Cabang'
              active={screen === 'branch'}
              onPress={() => dispatch(changePage('master', 'branch'))}
            />
            <ButtonTab
              className='menu_atm'
              style={{ marginRight: 10 }}
              title='ATM'
              active={screen === 'atm'}
              onPress={() => dispatch(changePage('master', 'atm'))}
            />
            <ButtonTab
              className='menu_denomisasi'
              style={{ marginRight: 10 }}
              title='Denominasi'
              active={screen === 'denominasi'}
              onPress={() => dispatch(changePage('master', 'denominasi'))}
            />
          </div>
        </div>
        {getPage(screen)}
      </div>
    </div>
  );
};

export default Master;
