import { useState } from 'react';
import Select from '@mui/material/Select';
import { MenuItem } from '@mui/material';
import { KeyboardArrowDown } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import Card from '../../../components/card/Card';
import DatePicker from '../../../components/datepicker/DatePicker';
import DropZoneDoc from '../../../components/dropzone/DropzoneDoc';
import Button from '../../../components/button/Button';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import Warning from '../../../components/warning/Warning';
import { DropdownSelect as DropdownSelectRaw } from '../../../components/dropdownAutoComplete';
import { formatRequestDateOnly } from '../../../helpers/functionFormat';
import { useAtmList } from '../api/useAtmList';
import { mapAtmOptions, AtmOption } from '../api/atmOption';
import {
  useUploadCoreStatement,
  useUploadSwitchingStatement,
  useDownloadStatement,
} from '../api/useStatementMutations';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

// The JS DropdownSelect infers several non-defaulted props as required; the original
// JSX (untyped) passed only the props below. Cast to keep that exact call shape.
const DropdownSelect = DropdownSelectRaw as any;

interface AlertState {
  show: boolean;
  message?: string;
  isError?: boolean;
}

interface WarningState {
  show: boolean;
  message1: string;
  message2: string;
}

const UnggahStatement = () => {
  useDocumentTitle('Unggah Statement');
  const profile = useSelector((state: any) => state.auth.profile);
  const atmListQuery = useAtmList();
  const uploadSwitchingMutation = useUploadSwitchingStatement();
  const uploadCoreMutation = useUploadCoreStatement();
  const downloadMutation = useDownloadStatement();

  const [document, setDocument] = useState('SWITCHING');
  const [isSyariah, setIsSyariah] = useState(false);
  const [date, setDate] = useState<Date | null>(new Date());
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
    null,
    null,
  ]);
  const [file, setFile] = useState<File | null>(null);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });
  const [warning, setWarning] = useState<WarningState>({
    show: false,
    message1: '',
    message2: '',
  });
  const [downloadDocument, setDownloadDocument] = useState('SWITCHING');
  const [downloadDate, setDownloadDate] = useState<Date | null>(null);
  const [downloadAtm, setDownloadAtm] = useState<AtmOption | null>(null);
  const [downloadOverride, setDownloadOverride] = useState(false);

  const loading =
    atmListQuery.isLoading ||
    uploadSwitchingMutation.isPending ||
    uploadCoreMutation.isPending ||
    downloadMutation.isPending;
  const atmList = mapAtmOptions(atmListQuery.data);

  const onSubmit = async () => {
    try {
      let response;
      if (document === 'SWITCHING') {
        response = await uploadSwitchingMutation.mutateAsync({
          file,
          startDate: formatRequestDateOnly(dateRange[0]),
          endDate: formatRequestDateOnly(dateRange[1]),
        });
      } else {
        response = await uploadCoreMutation.mutateAsync({
          file,
          isSyariah,
        });
      }

      setAlert({
        show: true,
        message: response.message,
        isError: false,
      });
      setDocument('SWITCHING');
      setDate(new Date());
      setDateRange([null, null]);
      setFile(null);
    } catch (error: any) {
      setAlert({
        show: true,
        message: error.message,
        isError: true,
      });
    }
  };

  const onDownload = async () => {
    try {
      await downloadMutation.mutateAsync({
        type: downloadDocument.toLowerCase(),
        atm: downloadAtm,
        tanggal: formatRequestDateOnly(downloadDate),
        override: downloadOverride,
      });
      setAlert({ show: true, message: 'Sukses', isError: false });
      setDownloadOverride(false);
    } catch (error: any) {
      if (error.message === 'Laporan Sudah Pernah di Ambil') {
        setDownloadOverride(true);
        setWarning({
          show: true,
          message1: 'Laporan Sudah Pernah di Ambil',
          message2: 'Override Data ?',
        });
      } else {
        setAlert({
          show: true,
          message: error.message,
          isError: true,
        });
      }
    }
  };

  const { features } = profile;
  const statusImport = features.find(
    (x: any) => x.name === 'FEATURE_IMPORT_STATEMENT'
  );
  const statusIntegrate = features.find(
    (x: any) => x.name === 'FEATURE_INTEGRATE_STATEMENT_BY_API'
  );

  return (
    <div>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
      />
      <Warning
        show={warning.show}
        message1={warning.message1}
        message2={warning.message2}
        modalClosed={() => {
          setWarning((prev) => ({ ...prev, show: false }));
          setDownloadOverride(false);
        }}
        onBtnPress={() => {
          onDownload();
          setWarning((prev) => ({ ...prev, show: false }));
          setDownloadOverride(false);
        }}
        buttonText2='Cancel'
      />
      {statusImport && (
        <div>
          <h2 className='page-header header-detail-rekonsiliasi'>
            Unggah Statement
          </h2>
          <div className='row container-detail-rekonsiliasi'>
            <div className='col-8 col-md-12 col-sm-12'>
              <Card className='card-detail-rekonsiliasi'>
                <h3 style={{ marginBottom: 20 }}>Informasi Statement</h3>
                <div className='row info-detail-rekonsiliasi'>
                  <div
                    className='col-6 col-md-12 col-sm-12'
                    style={{ marginBottom: '20px' }}
                  >
                    <label className='label-detail-rekonsiliasi'>
                      Tipe Dokumen
                    </label>
                    <div style={{ width: '100%', marginTop: '5px' }}>
                      <Select
                        IconComponent={KeyboardArrowDown}
                        labelId='documentTypeLabel'
                        id='documentType'
                        value={document}
                        style={{ width: '100%' }}
                        name='documentType'
                        size='small'
                        onChange={(e) => setDocument(e.target.value)}
                      >
                        <MenuItem value='SWITCHING'>Switching</MenuItem>
                        <MenuItem value='CORE'>Core Banking</MenuItem>
                      </Select>
                    </div>
                    {document === 'CORE' && (
                      <div
                        style={{
                          alignItems: 'center',
                          marginTop: 20,
                          marginBottom: 10,
                        }}
                      >
                        <label
                          className='label-detail-rekonsiliasi'
                          style={{ marginRight: 10 }}
                        >
                          Syariah
                        </label>
                        {/*<div style={{width: '280px', marginTop: '5px'}}>*/}
                        <input
                          checked={isSyariah}
                          type='checkbox'
                          name='syariah'
                          onChange={() => setIsSyariah(!isSyariah)}
                        />
                        {/*</div>*/}
                      </div>
                    )}
                  </div>
                  {document === 'SWITCHING' && (
                    <div className='col-6 col-md-12 col-sm-12'>
                      <label className='label-detail-rekonsiliasi'>
                        Tanggal
                      </label>
                      <div style={{ width: '100%', marginTop: '5px' }}>
                        <DatePicker
                          selectsRange={document === 'SWITCHING'}
                          date={document === 'SWITCHING' ? dateRange : date}
                          onchangeDate={(d: any) => {
                            if (document === 'SWITCHING') {
                              setDateRange(d);
                            } else {
                              setDate(d);
                            }
                          }}
                          customInputStyle={{
                            paddingTop: '8px',
                            paddingBottom: '8px',
                          }}
                          label='Pilih Tanggal'
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className='row info-detail-rekonsiliasi'>
                  <div className='col-12' style={{ marginTop: '10px' }}>
                    <label className='label-detail-rekonsiliasi'>
                      Lampirkan Dokumen
                    </label>
                    <DropZoneDoc
                      file={file}
                      onChangeFile={(f: File) => setFile(f)}
                    />
                  </div>
                  {document === 'CORE' && (
                    <div
                      style={{
                        marginLeft: '15px',
                        marginTop: '5px',
                        fontSize: '14px',
                        color: 'red',
                      }}
                    >
                      Format file harus .xlsx
                    </div>
                  )}
                </div>
                <div className='hr-detail-replenishment' />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    disabled={
                      document === 'SWITCHING'
                        ? !dateRange[0]
                        : !date || !file
                    }
                    title='Unggah'
                    onClick={onSubmit}
                  />
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
      {/*------------------------- Download -------------------------*/}
      {statusIntegrate && (
        <div>
          <h2 className='page-header header-detail-rekonsiliasi'>
            Ambil Data Statement
          </h2>
          <div className='row container-detail-rekonsiliasi'>
            <div className='col-8 col-md-12 col-sm-12'>
              <Card className='card-detail-rekonsiliasi'>
                <h3 style={{ marginBottom: 20 }}>Informasi Statement</h3>
                <div className='row info-detail-rekonsiliasi'>
                  <div
                    className='col-4 col-md-12 col-sm-12'
                    style={{ marginBottom: '20px' }}
                  >
                    <label className='label-detail-rekonsiliasi'>
                      Tipe Dokumen
                    </label>
                    <div style={{ width: '100%', marginTop: '5px' }}>
                      <Select
                        IconComponent={KeyboardArrowDown}
                        labelId='downloadDocumentTypeLabel'
                        id='downloadDocumentType'
                        value={downloadDocument}
                        style={{ width: '100%' }}
                        name='downloadDocumentType'
                        size='small'
                        onChange={(e) => setDownloadDocument(e.target.value)}
                      >
                        <MenuItem value='SWITCHING'>Switching</MenuItem>
                        <MenuItem value='CORE'>Core Banking</MenuItem>
                      </Select>
                    </div>
                  </div>
                  <div className='col-4 col-md-12 col-sm-12 '>
                    <label className='label-detail-rekonsiliasi'>Tanggal</label>
                    <div
                      style={{
                        width: '100%',
                        marginTop: '5px',
                        marginBottom: '20px',
                      }}
                    >
                      <DatePicker
                        date={downloadDate}
                        onchangeDate={(d: Date | null) => {
                          setDownloadDate(d);
                        }}
                        customInputStyle={{
                          paddingTop: '8px',
                          paddingBottom: '8px',
                        }}
                        label='Pilih Tanggal'
                      />
                    </div>
                  </div>
                  <div className='col-4 col-md-12 col-sm-12'>
                    <label className='label-detail-rekonsiliasi'>ATM</label>
                    <div style={{ width: '100%', marginTop: '5px' }}>
                      <DropdownSelect
                        style={{ width: '280px' }}
                        styleValue={{ paddingTop: 8, paddingBottom: 8 }}
                        value={downloadAtm}
                        options={atmList}
                        isOptionEqualToValue={(
                          option: AtmOption,
                          value: AtmOption
                        ) => option.value === value.value}
                        placeholder='Pilih ATM'
                        noOptionsText='ATM tidak ditemukan'
                        onChange={(_e: any, v: AtmOption | null) =>
                          setDownloadAtm(v)
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className='hr-detail-replenishment' />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    disabled={!downloadDate || !downloadAtm}
                    title='Ambil Data'
                    onClick={onDownload}
                  />
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnggahStatement;
