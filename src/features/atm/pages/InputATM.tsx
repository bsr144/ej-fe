import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../../pages/main/atm/input-atm.css';

import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import { formatRupiah } from '../../../helpers/functionFormat';
import { useAtmDetail } from '../api/useAtmDetail';
import { useCreateAtm, useEditAtm } from '../api/useAtmMutations';
import {
  useCreateAtmDenominator,
  useEditAtmDenominator,
  useFindAtmDenominator,
} from '../api/useAtmDenominator';
import { useBranchAll, useDenominatorList } from '../api/useAtmLookups';
import AtmFormFields from '../components/AtmFormFields';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress: (() => void) | null;
  onBackPress: (() => void) | null;
}

const InputATM = () => {
  useDocumentTitle('Form ATM');
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state ?? null) as any;

  const atmDetail = useAtmDetail(locationState?.id ?? '');
  const createAtm = useCreateAtm();
  const editAtm = useEditAtm();
  const createDenominator = useCreateAtmDenominator();
  const editDenominator = useEditAtmDenominator();
  const findDenominator = useFindAtmDenominator();
  const branchAll = useBranchAll();
  const denominatorList = useDenominatorList();

  const textInputRef = useRef<HTMLDivElement>(null);
  const prevIdRef = useRef<any>(null);

  const [id, setId] = useState<any>(null);
  const [name, setName] = useState('');
  const [locationValue, setLocationValue] = useState('');
  const [description, setDescription] = useState('');
  const [merk, setMerk] = useState('');
  const [denominatorId, setDenominatorId] = useState<any>(null);
  const [type1, setType1] = useState<any>('');
  const [type2, setType2] = useState<any>('');
  const [type3, setType3] = useState<any>('');
  const [type4, setType4] = useState<any>('');
  const [norek, setNorek] = useState('');
  const [key, setKey] = useState('');
  const [label, setLabel] = useState('');
  const [branch, setBranch] = useState<any>('');
  const [loading, setLoading] = useState(false);
  const [elementWidth, setElementWidth] = useState(300);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
    onBtnPress: null,
    onBackPress: null,
  });

  const onLoadATM = async () => {
    setLoading(true);
    try {
      const response = await atmDetail.refetch();
      if (response.error) {
        throw response.error;
      }
      const data: any = response.data?.data;
      setId(data.atm_id);
      setBranch({
        value: data.Branch.branch_id,
        name: data.Branch.name,
      });
      setName(data.name);
      setLocationValue(data.location);
      setMerk(data.merk);
      setNorek(data.account_no);
      setKey(data.atm_key);
      setLabel(data.atm_label);
      setDescription(data.description);
      setLoading(false);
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

  const onFindAtmDenominator = async (atmId: string) => {
    setLoading(true);
    try {
      const response = await findDenominator.mutateAsync(atmId);
      const { data } = response;
      setLoading(false);
      setDenominatorId(
        (data?.atm_denominator_id ?? 0) > 1 ? data?.atm_denominator_id : null
      );
      setType1(data?.denominator_value_1);
      setType2(data?.denominator_value_2);
      setType3(data?.denominator_value_3);
      setType4(data?.denominator_value_4);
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

  // mount: seed from navigation state, measure width, load lookups
  useEffect(() => {
    if (locationState) {
      setId(locationState.id);
      setName(locationState.name);
      setLocationValue(locationState.location);
      setMerk(locationState.merk);
      setNorek(locationState.norek);
      setDescription(locationState.description);
      setKey(locationState.atm_key);
      setLabel(locationState.atm_label);
    }
    if (textInputRef.current) {
      setElementWidth(textInputRef.current.offsetWidth);
    }
    branchAll.refetch().finally(() => setLoading(false));
    denominatorList.refetch().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // mirror componentDidUpdate: when id changes, (re)load ATM + denominator
  useEffect(() => {
    if (prevIdRef.current !== id) {
      prevIdRef.current = id;
      onLoadATM();
      onFindAtmDenominator(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const onCreateAtmDenominators = async (atmId: any) => {
    setLoading(true);
    try {
      const response = await createDenominator.mutateAsync({
        atmId,
        type1,
        type2,
        type3,
        type4,
      });
      setName('');
      setLocationValue('');
      setDescription('');
      setMerk('');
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

  const onEditAtmDenominators = async () => {
    setLoading(true);
    try {
      const response = await editDenominator.mutateAsync({
        denominatorId,
        atmId: id,
        type1,
        type2,
        type3,
        type4,
      });
      setName('');
      setLocationValue('');
      setDescription('');
      setMerk('');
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

  const onCreateATM = async () => {
    setLoading(true);
    try {
      const response = await createAtm.mutateAsync({
        name,
        location: locationValue,
        description,
        merk,
        norek,
        key,
        label,
        branch,
      });
      await onCreateAtmDenominators(response?.id);
      setName('');
      setLocationValue('');
      setDescription('');
      setMerk('');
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

  const onEditATM = async () => {
    setLoading(true);
    try {
      const response = await editAtm.mutateAsync({
        id,
        name,
        location: locationValue,
        description,
        merk,
        norek,
        key,
        label,
        branch,
      });
      if (denominatorId) {
        await onEditAtmDenominators();
      } else {
        await onCreateAtmDenominators(id);
      }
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
      setAlert((prev) => ({
        ...prev,
        show: true,
        message: error.message,
        isError: true,
      }));
    }
  };

  const validateIPaddress = (ipaddress: string) => {
    if (
      /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(
        ipaddress
      )
    ) {
      return true;
    }
    return false;
  };

  const formatDropdownDenominasi = () => {
    const list = denominatorList.data.map((item) => {
      return {
        value: item?.value,
        name: formatRupiah(item.value, '.'),
        // name: `${formatRupiah(item.value, '.')} (${item?.description})`
      };
    });
    list.unshift({ value: '', name: 'Pilih Denominator' } as any);
    return list;
  };

  const getValue = (value: any) => {
    if (value) {
      return { value: value, name: formatRupiah(value, '.') };
    } else {
      return { value: '', name: '' };
    }
  };

  const onChangeType = (
    typeKey: 'type1' | 'type2' | 'type3' | 'type4',
    value: any
  ) => {
    if (typeKey === 'type1') {
      setType1(value);
    } else if (typeKey === 'type2') {
      setType2(value);
    } else if (typeKey === 'type3') {
      setType3(value);
    } else {
      setType4(value);
    }
  };

  const branchData = branchAll.data?.map(({ name, id }) => ({
    value: id,
    name: name,
  }));

  const submitDisabled =
    !name ||
    !locationValue ||
    !merk ||
    (merk === 'hitachi' && !validateIPaddress(key));

  return (
    <div className='col-12' style={{ marginBottom: 20 }}>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
        onBtnPress={alert.onBtnPress}
        onBackPress={alert.onBackPress}
      />
      <div className='row'>
        <AtmFormFields
          textInputRef={textInputRef}
          isEdit={!!id}
          elementWidth={elementWidth}
          name={name}
          branch={branch}
          branchData={branchData}
          location={locationValue}
          label={label}
          type1={type1}
          type2={type2}
          type3={type3}
          type4={type4}
          denominatorOptions={formatDropdownDenominasi()}
          getValue={getValue}
          norek={norek}
          merk={merk}
          atmKey={key}
          description={description}
          submitDisabled={submitDisabled}
          onChangeName={setName}
          onChangeBranch={setBranch}
          onChangeLocation={setLocationValue}
          onChangeLabel={setLabel}
          onChangeType={onChangeType}
          onChangeNorek={setNorek}
          onChangeMerk={setMerk}
          onChangeKey={setKey}
          onChangeDescription={setDescription}
          onSubmit={id ? onEditATM : onCreateATM}
        />
      </div>
    </div>
  );
};

export default InputATM;
