import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ReactComponent as ArrowLeftSvg } from '../../../assets/icons/arrow-left.svg';
import { ReactComponent as ArrowRightSvg } from '../../../assets/icons/arrow-right.svg';
import { ReactComponent as CheckSvg } from '../../../assets/icons/check.svg';
import { ReactComponent as EyeSvg } from '../../../assets/icons/eye-line.svg';
import Alert from '../../../components/alert/Alert';
import Button from '../../../components/button/Button';
import Loader from '../../../components/loader/Loader';
import Modal from '../../../components/modal/Modal';
import Table from '../../../components/table/Table';
import Warning from '../../../components/warning/Warning';
import { tableFunction } from '../../../helpers/functionEJ';
import {
  formatRupiah,
  formatUTCDisplayDate,
} from '../../../helpers/functionFormat';
import {
  useCheckRecon,
  useReconDetail,
  useReconDocByATM,
} from '../api/useReconDocByATM';
import AtmInfoCard from '../components/AtmInfoCard';
import DocumentFilterBar from '../components/DocumentFilterBar';
import ReconActionBar from '../components/ReconActionBar';
import ReconDetailModalBody from '../components/ReconDetailModalBody';
import '../../../pages/main/rekonsiliasi/rekonsiliasi-dokumen.css';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface Option {
  value: string;
  name: string;
}

interface TableConfig {
  page: number;
  sort: string;
  limit: number;
  filter: string;
}

interface ModalState {
  show: boolean;
  body: any;
}

interface ModalCheckState {
  show: boolean;
  message1: string;
  message2: string;
  data: any;
}

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress: (() => void) | null;
  onBackPress: (() => void) | null;
}

const sourceListBase: Option[] = [
  { value: 'SEMUA', name: 'Semua Dokumen' },
  { value: 'ej', name: 'EJ' },
  { value: 'switching', name: 'Switching' },
  { value: 'core', name: 'Core Banking' },
];

const filterList: Option[] = [
  { value: 'ALL', name: 'All' },
  { value: 'MATCH', name: 'Sukses' },
  { value: 'UNMATCH', name: 'Mismatch' },
];

const sortList: Option[] = [
  { value: 'resi_number', name: 'No. Resi Terkecil' },
  { value: '-resi_number', name: 'No. Resi Terbesar' },
  { value: 'datetime', name: 'Tanggal Terlama' },
  { value: '-datetime', name: 'Tanggal Terbaru' },
];

const RekonsiliasiDokumenATM = () => {
  useDocumentTitle('Rekonsiliasi Dokumen ATM');
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state ?? {}) as {
    atmId?: string;
    atmName?: string;
    date?: string;
  };

  const atmId = locationState.atmId ?? null;
  const atmName = locationState.atmName ?? null;
  const date = locationState.date ?? '';

  const [sourceType, setSourceType] = useState<Option>({
    value: 'SEMUA',
    name: 'Semua Dokumen',
  });
  const [sourceType2, setSourceType2] = useState<Option>({
    value: 'SEMUA',
    name: 'Semua Dokumen',
  });
  const [filterBy, setFilterBy] = useState<Option>({ value: 'ALL', name: 'All' });
  const [sortBy, setSortBy] = useState<Option>({
    value: 'resi_number',
    name: 'No. Resi Terkecil',
  });
  const [modal, setModal] = useState<ModalState>({ show: false, body: null });
  const [tableConfig, setTableConfig] = useState<TableConfig>({
    page: 1,
    sort: 'resi_number',
    limit: 10,
    filter: 'ALL',
  });
  const [modalCheck, setModalCheck] = useState<ModalCheckState>({
    show: false,
    message1: 'Apakah anda yakin sudah mengecek transaksi ini ?',
    message2: '',
    data: null,
  });
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
    onBtnPress: null,
    onBackPress: null,
  });
  const [busy, setBusy] = useState(false);

  const reconDoc = useReconDocByATM({
    date,
    atmId,
    sourceType: sourceType.value,
    sourceType2: sourceType2.value,
    page: tableConfig.page,
    limit: tableConfig.limit,
    sort: tableConfig.sort,
    filter: tableConfig.filter,
  });
  const reconDetail = useReconDetail();
  const checkRecon = useCheckRecon();

  const documents = reconDoc.data.transactions;
  const meta = reconDoc.data.meta;
  const loading = reconDoc.isFetching || busy;

  const onChangeDropdown = (
    item: Option,
    sourceTypeKey: 'sortBy' | 'filterBy' | 'sourceType' | 'sourceType2'
  ) => {
    if (sourceTypeKey === 'sortBy') {
      setSortBy(item);
      setTableConfig((prev) => ({ ...prev, sort: item.value }));
    } else if (sourceTypeKey === 'filterBy') {
      setFilterBy(item);
      setTableConfig((prev) => ({ ...prev, filter: item.value }));
    } else if (sourceTypeKey === 'sourceType') {
      setSourceType(item);
    } else {
      setSourceType2(item);
    }
  };

  const onGetReconDetail = async (fileId: string, source: string) => {
    setBusy(true);
    try {
      const data = await reconDetail.mutateAsync({ fileId, source });
      setBusy(false);
      onShowModal(data, false);
    } catch (error) {
      setBusy(false);
    }
  };

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = (identifier as string) === 'search' ? 1 : page;
      return {
        ...prevState,
        [identifier]: value,
        page: page,
      };
    });
  };

  const onShowModal = (data: any, isError: boolean) => {
    setModal({
      show: true,
      body: (
        <ReconDetailModalBody
          data={data}
          isError={isError}
          atmId={atmId}
          onSeeFailed={(to) => navigate(to)}
        />
      ),
    });
  };

  const onChecked = async (data: any) => {
    try {
      setBusy(true);
      const response = await checkRecon.mutateAsync({
        transactionId: data?.transaction_id,
        headerCoreStatementId: data?.header_core_statement_id,
        atmId: data?.atm_id,
        isCheckedFlag: true,
      });
      if (response?.meta?.http_status === 200) {
        await reconDoc.refetch();
        setBusy(false);
      } else {
        setBusy(false);
      }
    } catch (error: any) {
      setBusy(false);
      setAlert({
        show: true,
        message: error.message,
        isError: true,
        onBtnPress: null,
        onBackPress: null,
      });
    }
  };

  const formatTable = (data: any[]) => {
    let newInisiasiList: any[] = [];
    if (data) {
      newInisiasiList = data.map((item) => {
        return {
          id: item.transaction_id,
          cardNumber: item.card_number,
          rekNumber: item.account_number,
          resiNumber: item.resi_number,
          tanggal: formatUTCDisplayDate(item.date_time),
          Jumlah: formatRupiah(item.total, '.'),
          totalSelish: formatRupiah(item.total_different, '.'),
          type: item.type,
          fileId: '#' + item.transaction_id,
          pembeda: tableFunction.checkingPembeda(item.pembeda),
          alasan: (
            <div
              className='rekon-atm-alasan'
              onClick={() => onGetReconDetail(item.transaction_id, item.source)}
            >
              {item.alasan}
            </div>
          ),
          status: item?.status,
          aksi: (
            <div>
              <Button
                style={{ padding: '2px 4px 1px 4px' }}
                title={<EyeSvg />}
                onClick={() =>
                  onGetReconDetail(item.transaction_id, item.source)
                }
              />
              <Button
                disabled={item?.status === 'Checked'}
                style={{ padding: '2px 4px 1px 4px', marginLeft: 10 }}
                title={<CheckSvg />}
                onClick={() =>
                  setModalCheck((prev) => ({
                    ...prev,
                    show: true,
                    data: item,
                  }))
                }
              />
            </div>
          ),
        };
      });
    }

    return newInisiasiList;
  };

  // Original reloaded on tableConfig / source / date change; the query key drives it now.
  useEffect(() => {}, [
    tableConfig,
    date,
    sourceType.value,
    sourceType2.value,
    atmId,
  ]);

  const columns = useMemo(
    () => [
      { name: 'No Kartu', style: { width: '15%' } },
      { name: 'No Rekening', style: { width: '15%' } },
      { name: 'Nomor Resi', style: { width: '15%' } },
      { name: 'Tanggal', style: { width: '15%' } },
      { name: 'Jumlah', style: { width: 200 } },
      { name: 'Total Selisih', style: { width: 200 } },
      { name: 'Tipe Transaksi', style: { width: '15%' } },
      { name: 'File ID', style: { width: '15%' } },
      { name: 'Log Missmatch', style: { width: '20%', textAlign: 'center' } },
      { name: 'Alasan', style: { width: '15%' } },
      { name: 'Status', style: { width: '15%' } },
      { name: 'Aksi', style: { width: '10%', textAlign: 'center' } },
    ],
    []
  );

  return (
    <div>
      <Modal
        show={modal.show}
        useHeader={true}
        style={{ maxHeight: '90%' }}
        styleHeader={{ border: 'none', marginBottom: 0 }}
        modalClosed={() => setModal((prev) => ({ ...prev, show: false }))}
        body={modal.body}
      />
      <Warning
        show={modalCheck.show}
        message1={modalCheck.message1}
        message2={modalCheck.message2}
        modalClosed={() =>
          setModalCheck((prev) => ({ ...prev, show: false, data: null }))
        }
        onBtnPress={() => {
          onChecked(modalCheck.data);
          setModalCheck((prev) => ({ ...prev, show: false, data: null }));
        }}
        buttonText2='Tidak'
        buttonText='Ya'
      />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
        onBtnPress={alert.onBtnPress}
        onBackPress={alert.onBackPress}
      />
      <Loader show={loading} />
      <div className='back-rekon-doc' onClick={() => navigate(-1)}>
        <ArrowLeftSvg
          className='arrow-back-rekon-doc'
          stroke={'#667AB3'}
          width={20}
          height={20}
        />
        <div className='label-back-rekon-doc'>Kembali</div>
      </div>
      <div className='row container-detail-rekonsiliasi'>
        <AtmInfoCard atmId={atmId} atmName={atmName} />
        <DocumentFilterBar
          sourceType={sourceType}
          sourceType2={sourceType2}
          sourceList={sourceListBase}
          sourceList2={sourceListBase}
          onChangeSourceType={(item) => onChangeDropdown(item, 'sourceType')}
          onChangeSourceType2={(item) => onChangeDropdown(item, 'sourceType2')}
        />
        <div className='col-12'>
          <div className='row' style={{ margin: '15px 0' }}>
            <div>
              <h4
                className='title-rekon-doc'
                style={{ marginTop: 15, marginBottom: 15 }}
              >
                Tidak Sesuai
              </h4>
              <p>
                Berikut ini adalah daftar transaksi yg telah berhasil dilakukan
              </p>
            </div>
            <div
              className='row title-failed-trx'
              onClick={() => {
                navigate(
                  `/rekonsiliasi-dokumen-fail/${date}/${atmId}`
                );
              }}
            >
              <p>Lihat Transaksi Gagal </p>
              <ArrowRightSvg
                className='arrow-back-rekon-doc'
                stroke={'#DE5242'}
                width={20}
                height={20}
              />
            </div>
          </div>
          <ReconActionBar
            filterBy={filterBy}
            filterList={filterList}
            sortBy={sortBy}
            sortList={sortList}
            onChangeFilterBy={(item) => onChangeDropdown(item, 'filterBy')}
            onChangeSortBy={(item) => onChangeDropdown(item, 'sortBy')}
          />
          <Table
            columns={columns}
            data={formatTable(documents)}
            tableConfig={tableConfig}
            onChange={onChangeTable}
            useFooter
            meta={meta ? (meta.total ? meta : null) : null}
          />
        </div>
      </div>
    </div>
  );
};

export default RekonsiliasiDokumenATM;
