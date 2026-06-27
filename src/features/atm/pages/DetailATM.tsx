import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import '../../../pages/main/atm/detail-atm.css';

import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import {
  formatRupiah,
  formatDisplayDate,
  formatRequestDownloadDate,
} from '../../../helpers/functionFormat';
import { useAtmDetail, useDeleteAtm } from '../api/useAtmDetail';
import { useFindAtmDenominator } from '../api/useAtmDenominator';
import {
  useDownloadReplenishment,
  useReplenishmentList,
} from '../api/useReplenishmentList';
import AtmInformationCard from '../components/AtmInformationCard';
import AtmActionCard from '../components/AtmActionCard';
import ReplenishmentHistoryTable from '../components/ReplenishmentHistoryTable';
import DownloadReportModal from '../components/DownloadReportModal';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress: (() => void) | null;
  onBackPress: (() => void) | null;
}

interface ModalDate {
  show: boolean;
  useHeader: boolean;
  title: string;
  dateRange: [Date | null, Date | null];
}

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

const DetailATM = () => {
  useDocumentTitle('Detail ATM');
  const location = useLocation();
  const navigate = useNavigate();
  const { id: routeId } = useParams<{ id: string }>();
  const profile = useSelector((state: any) => state.auth.profile);
  const locationState = (location.state ?? null) as any;

  const atmDetail = useAtmDetail(locationState?.id ?? '');
  const findDenominator = useFindAtmDenominator();
  const deleteAtm = useDeleteAtm();
  const downloadReplenishment = useDownloadReplenishment();

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [branch, setBranch] = useState<any>({});
  const [locationValue, setLocationValue] = useState('');
  const [merk, setMerk] = useState('');
  const [type1, setType1] = useState<any>('');
  const [type2, setType2] = useState<any>('');
  const [type3, setType3] = useState<any>('');
  const [type4, setType4] = useState<any>('');
  const [norek, setNorek] = useState('');
  const [description, setDescription] = useState<any>('-');
  const [saldoAktif, setSaldoAktif] = useState<any>('');
  const [lastIsiUlang, setLastIsiUlang] = useState<any>('');
  const [saldo, setSaldo] = useState<any>(0);
  const [key, setKey] = useState('');
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
    onBtnPress: null,
    onBackPress: null,
  });
  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: '-replenishment_id',
    limit: 10,
  });
  const [modalDate, setModalDate] = useState<ModalDate>({
    show: false,
    useHeader: false,
    title: 'Unduh Laporan',
    dateRange: [null, null],
  });

  const branchId = profile?.branchId;
  const replenishment = useReplenishmentList({
    page: tableConfig.page,
    limit: tableConfig.limit,
    keyword: tableConfig.search,
    sort: tableConfig.sort,
    atmId: id || null,
    branchId,
    enabled: profile.roleId !== 3 && !!id,
  });

  const loadDetailATM = useCallback(async () => {
    setLoading(true);
    try {
      const response = await atmDetail.refetch();
      if (response.error) {
        throw response.error;
      }
      const atm = response.data?.data;
      setId(atm.atm_id);
      setName(atm.name);
      setBranch(atm.Branch);
      setLocationValue(atm.location ? atm.location : '-');
      setMerk(atm.merk ? atm.merk : '-');
      setNorek(atm.account_no ? atm.account_no : '-');
      setDescription(atm.description ? atm.description : '-');
      setSaldoAktif(atm.balance ? formatRupiah(atm.balance, '.') : 'Rp. 0');
      setLastIsiUlang(
        atm.updated_at ? formatDisplayDate(atm.updated_at) : '-'
      );
      setSaldo(atm.balance ? atm.balance : 0);
      setKey(atm.atm_key);
      setLabel(atm.atm_label ? atm.atm_label : '-');
      setLoading(false);
    } catch (error: any) {
      setLoading(false);
      setAlert((prev) => ({
        ...prev,
        show: true,
        message: error.message,
        isError: true,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const findAtmDenominator = useCallback(async (atmId: string) => {
    try {
      const response = await findDenominator.mutateAsync(atmId);
      const { data } = response;
      setType1(data?.denominator_value_1);
      setType2(data?.denominator_value_2);
      setType3(data?.denominator_value_3);
      setType4(data?.denominator_value_4);
    } catch (error: any) {
      setLoading(false);
      setAlert((prev) => ({
        ...prev,
        show: true,
        message: error.message,
        isError: true,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (locationState) {
      setId(locationState.id);
      setName(locationState.name);
      setLocationValue(locationState.location);
      setMerk(locationState.merk ? locationState.merk : '-');
      setNorek(locationState.norek ? locationState.norek : '-');
      setLabel(locationState.label ? locationState.label : '-');
      setDescription(locationState.description);
      setSaldoAktif(locationState.saldoAktif ? locationState.saldoAktif : '-');
      setLastIsiUlang('-');
      loadDetailATM();
      findAtmDenominator(locationState.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = identifier === 'search' ? 1 : page;
      return {
        ...prevState,
        [identifier]: value,
        page: page,
      };
    });
  };

  const onDeleteATM = async () => {
    setLoading(true);
    try {
      if (!routeId) {
        throw new Error('Internal Server Error');
      }
      const response = await deleteAtm.mutateAsync(routeId);
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
        onBtnPress: () => navigate(-1),
        onBackPress: () => navigate(-1),
      });
    } catch (error: any) {
      setLoading(false);
      setAlert({
        show: true,
        message: error.message,
        isError: true,
        onBtnPress: null,
        onBackPress: null,
      });
    }
  };

  const onDownloadReplenishment = async () => {
    setModalDate((prev) => ({ ...prev, show: false }));
    setLoading(true);
    try {
      const response: any = await downloadReplenishment.mutateAsync({
        keyword: '',
        sort: 'replenishment_id',
        category: null,
        startDate: modalDate.dateRange[0]
          ? formatRequestDownloadDate(modalDate.dateRange[0])
          : null,
        endDate: modalDate.dateRange[1]
          ? formatRequestDownloadDate(modalDate.dateRange[1])
          : null,
        atmId: locationState.id,
      });
      var fileURL = window.URL.createObjectURL(new Blob([response.data]));
      var fileLink = document.createElement('a');
      fileLink.href = fileURL;
      fileLink.setAttribute('download', 'Laporan Isi Ulang.xlsx');
      document.body.appendChild(fileLink);
      fileLink.click();
      fileLink.remove();
    } catch (error) {
      setLoading(false);
    }
  };

  const onClickReplenishment = (item: any) => {
    navigate(`/replenishment/${item.replenishment_id}`, {
      state: { ...item },
    });
  };

  const onInisiasi = () => {
    navigate(`/inisiasi-ulang/form-inisiasi-ulang`, {
      state: {
        atmId: id,
        atmName: name,
        atmLocation: locationValue,
        saldo: saldo,
      },
    });
  };

  const onEdit = () => {
    navigate(`/edit-atm/${id}`, {
      state: {
        id: id,
        name: name,
        location: locationValue,
        merk: merk,
        norek: norek,
        description: description,
      },
    });
  };

  return (
    <div className='detail-atm'>
      <h2 className='page-header header-detail-atm'>Detail ATM</h2>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
        onBtnPress={alert.onBtnPress}
        onBackPress={alert.onBackPress}
      />
      <DownloadReportModal
        modalDate={modalDate}
        loading={loading}
        onClose={() => setModalDate((prev) => ({ ...prev, show: false }))}
        onChangeDate={(date) =>
          setModalDate((prev) => ({ ...prev, dateRange: date }))
        }
        onDownload={onDownloadReplenishment}
      />
      <div className='row container-detail-atm'>
        <AtmInformationCard
          id={id}
          atmKey={key}
          label={label}
          name={name}
          branchName={branch.name}
          location={locationValue}
          merk={merk}
          type1={type1}
          type2={type2}
          type3={type3}
          type4={type4}
          norek={norek}
          description={description}
          saldoAktif={saldoAktif}
        />
        <AtmActionCard
          roleId={profile.roleId}
          lastIsiUlang={lastIsiUlang}
          onInisiasi={onInisiasi}
          onEdit={onEdit}
          onDelete={onDeleteATM}
        />
      </div>
      {profile.roleId !== 3 && (
        <ReplenishmentHistoryTable
          data={replenishment.data.data}
          meta={replenishment.data.meta}
          tableConfig={tableConfig}
          onChange={onChangeTable}
          onOpenDownload={() =>
            setModalDate((prev) => ({
              ...prev,
              show: true,
              useHeader: true,
              dateRange: [null, null],
            }))
          }
          onClickReplenishment={onClickReplenishment}
        />
      )}
    </div>
  );
};

export default DetailATM;
