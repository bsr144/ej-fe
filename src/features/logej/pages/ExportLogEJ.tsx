import { useState } from 'react';
import { Card } from '@mui/material';
import Loader from '../../../components/loader/Loader';
import { DropdownSelect as DropdownSelectRaw } from '../../../components/dropdownAutoComplete';
import DatePicker from '../../../components/datepicker/DatePicker';
import Button from '../../../components/button/Button';
import Alert from '../../../components/alert/Alert';
import { useAtmList } from '../api/useAtmList';
import { mapAtmOptions, AtmOption } from '../api/atmOption';
import { useExportLogEJ } from '../api/useLogEjMutations';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

// The JS DropdownSelect infers several non-defaulted props as required; the original
// JSX (untyped) passed only the props below. Cast to keep that exact call shape.
const DropdownSelect = DropdownSelectRaw as any;

interface AlertState {
  show: boolean;
  message?: string;
  isError?: boolean;
}

const ExportLogEJ = () => {
  useDocumentTitle('Export Log EJ');
  const atmListQuery = useAtmList();
  const exportMutation = useExportLogEJ();

  const [atm, setAtm] = useState<AtmOption | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const loading = atmListQuery.isLoading || exportMutation.isPending;
  const atmList = mapAtmOptions(atmListQuery.data);

  const onSubmit = async () => {
    try {
      const response = await exportMutation.mutateAsync({ date, atm });
      setAlert({
        show: true,
        message: response?.message,
        isError: false,
      });
    } catch (error: any) {
      setAlert({
        show: true,
        message: error.message,
        isError: true,
      });
    }
  };

  return (
    <div>
      <h2 className='page-header'>Export EJ Log</h2>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
        onBtnPress={null}
        onBackPress={null}
      />
      <div className='row container-detail-rekonsiliasi'>
        <div className='col-8 col-md-12 col-sm-12'>
          <Card
            className='card-detail-rekonsiliasi'
            style={{ paddingTop: 30, paddingBottom: 30 }}
          >
            <h3 style={{ marginBottom: 20 }}>Informasi EJ Log</h3>
            <div
              className='row info-detail-rekonsiliasi'
              style={{ paddingTop: '20px' }}
            >
              <div
                className='col-6 col-md-12 col-sm-12'
                style={{ marginBottom: '20px' }}
              >
                <label className='label-detail-rekonsiliasi'>Tanggal</label>
                <div style={{ width: '100%', marginTop: '5px' }}>
                  <DatePicker
                    date={date}
                    onchangeDate={(d: Date | null) => {
                      setDate(d);
                    }}
                    customInputStyle={{
                      paddingTop: '8px',
                      paddingBottom: '8px',
                    }}
                    label='Pilih Tanggal'
                  />
                </div>
              </div>
              <div
                className='col-6 col-md-12 col-sm-12'
                style={{ marginBottom: '20px' }}
              >
                <label className='label-detail-rekonsiliasi'>Pilih ATM</label>
                <div style={{ width: '100%', marginTop: '5px' }}>
                  <DropdownSelect
                    style={{ width: '280px' }}
                    styleValue={{ paddingTop: 8, paddingBottom: 8 }}
                    value={atm}
                    options={atmList}
                    isOptionEqualToValue={(option: AtmOption, value: AtmOption) =>
                      option.value === value.value
                    }
                    placeholder='Pilih ATM'
                    noOptionsText='ATM tidak ditemukan'
                    onChange={(_e: any, v: AtmOption | null) => setAtm(v)}
                  />
                </div>
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                disabled={!date || !atm}
                title='Export'
                onClick={onSubmit}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ExportLogEJ;
