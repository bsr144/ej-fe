import { useState } from 'react';
import { useSelector } from 'react-redux';
import Alert from '../../../components/alert/Alert';
import Loader from '../../../components/loader/Loader';
import { Card, FormControlLabel } from '@mui/material';
import Switch from '@mui/material/Switch';
import {
  useSetImportFeature,
  useSetIntegrateFeature,
} from '../api/useFeatureSettings';

interface AlertState {
  show: boolean;
  message?: string;
  isError?: boolean;
}

const switchSx = {
  width: 40,
  height: 20,
  padding: 0,
  marginRight: 2,
  '& .MuiSwitch-switchBase': {
    padding: 0,
    margin: 0.2,
    transitionDuration: '300ms',
    '&.Mui-checked': {
      transform: 'translateX(19px)',
      color: '#fff',
      '& + .MuiSwitch-track': {
        backgroundColor: '#667AB3',
        opacity: 1,
        border: 0,
      },
    },
  },
  '& .MuiSwitch-thumb': {
    boxSizing: 'border-box',
    width: 17,
    height: 17,
  },
  '& .MuiSwitch-track': {
    borderRadius: 26 / 2,
    backgroundColor: 'gray',
    opacity: 1,
  },
};

const AksesMenu = () => {
  const profile = useSelector((state: any) => state.auth.profile);
  const setImport = useSetImportFeature();
  const setIntegrate = useSetIntegrateFeature();

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    isError: false,
  });

  const changeImport = async (value: boolean) => {
    setLoading(true);
    await setImport.mutateAsync(value);
    setLoading(false);
  };

  const changeIntegrate = async (value: boolean) => {
    setLoading(true);
    await setIntegrate.mutateAsync(value);
    setLoading(false);
  };

  const features = profile?.features ?? [];
  const statusImport = features.find(
    (x: any) => x.name === 'FEATURE_IMPORT_STATEMENT'
  );
  const statusIntegrate = features.find(
    (x: any) => x.name === 'FEATURE_INTEGRATE_STATEMENT_BY_API'
  );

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
            <div className='col-12' style={{ paddingTop: 34, paddingBottom: 20 }}>
              <h4
                style={{
                  marginBottom: 20,
                  fontSize: '18px',
                  fontFamily: 'Inter',
                }}
              >
                Unggah Statement
              </h4>
              <div style={{ paddingLeft: 10, marginTop: 34 }}>
                <div>
                  <FormControlLabel
                    value='import'
                    control={
                      <Switch
                        value={statusImport?.is_allow ?? false}
                        checked={statusImport?.is_allow ?? false}
                        onChange={(e, value) => changeImport(value)}
                        sx={switchSx}
                      />
                    }
                    label='Import'
                    labelPlacement='end'
                  />
                </div>
                <div style={{ marginTop: 20 }}>
                  <FormControlLabel
                    value='integrasi'
                    control={
                      <Switch
                        onChange={(e, value) => changeIntegrate(value)}
                        value={statusIntegrate?.is_allow ?? false}
                        checked={statusIntegrate?.is_allow ?? false}
                        sx={switchSx}
                      />
                    }
                    label='Integrasi'
                    labelPlacement='end'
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

export default AksesMenu;
