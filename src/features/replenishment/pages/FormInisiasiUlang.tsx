import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import '../../../pages/main/inisiasi-ulang/detail-replenishment.css';

import Card from '../../../components/card/Card';
import TextInput from '../../../components/textInput/TextInput';
import Button from '../../../components/button/Button';
import CatridgeForm from '../../../components/catridge/CatridgeForm';
import {
  formatRupiah,
  formatRequestDateOnly,
} from '../../../helpers/functionFormat';
import denominasiList from '../../../assets/JsonData/denominasi-list.json';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import DatePicker from '../../../components/datepicker/DatePicker';
import { useCreateReplenishment } from '../api/useCreateReplenishment';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress?: (() => void) | null;
}

const FormInisiasiUlang = () => {
  useDocumentTitle('Form Inisiasi Ulang');
  const location = useLocation();
  const navigate = useNavigate();
  const user = useSelector((state: any) => state.auth.profile);

  const createReplenishment = useCreateReplenishment();

  const [atm, setAtm] = useState<any>({
    id: null,
    name: '',
    location: '',
    saldo: 0,
  });
  const [date, setDate] = useState<any>(null);
  const [catridges, setCatridges] = useState<any[]>([]);
  const [total, setTotal] = useState<any>('0');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const onAddCatridge = () => {
    let denoList: any = {};
    let rejectList: any = {};
    for (let i = 0; i < denominasiList.length; i++) {
      denoList = {
        ...denoList,
        [`deno_${denominasiList[i].denominator_id}`]: {
          id: denominasiList[i].denominator_id,
          value: '0',
        },
      };
      rejectList = {
        ...rejectList,
        [`reject_${denominasiList[i].denominator_id}`]: {
          id: denominasiList[i].denominator_id,
          value: '0',
        },
      };
    }

    let catridge = {
      nomorSeri: '',
      ...denoList,
      ...rejectList,
      total: '0',
    };
    setCatridges((prev) => {
      prev.push(catridge);
      return prev;
    });
    setCatridges((prev) => [...prev]);
  };

  useEffect(() => {
    if (location && location.state) {
      const state: any = location.state;
      setAtm({
        id: state.atmId,
        name: state.atmName,
        location: state.atmLocation,
        saldo: state.saldo,
      });
    }
    onAddCatridge();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDeleteCatridge = (index: number) => {
    let nextCatridges = catridges;
    nextCatridges.splice(index, 1);
    let totalAll = 0;
    for (let i = 0; i < nextCatridges.length; i++) {
      totalAll += parseInt(nextCatridges[i].total);
    }
    setCatridges([...nextCatridges]);
    setTotal(totalAll);
  };

  const onChangeInputCatridge = (
    index: number,
    identifier: string,
    value: any
  ) => {
    let nextCatridges = catridges;
    let catridge = catridges[index];

    if (typeof catridge[identifier] === 'object') {
      catridge = {
        ...catridge,
        [identifier]: {
          ...catridge[identifier],
          value: isNaN(value) ? 0 : value,
        },
      };
    } else {
      catridge = {
        ...catridge,
        [identifier]: value,
      };
    }

    let catridgeTotal = 0;

    for (let i = 0; i < denominasiList.length; i++) {
      catridgeTotal =
        catridgeTotal +
        denominasiList[i].value *
          parseInt(catridge[`deno_${denominasiList[i].denominator_id}`].value);
      catridgeTotal =
        catridgeTotal -
        denominasiList[i].value *
          parseInt(
            catridge[`reject_${denominasiList[i].denominator_id}`].value
          );
    }
    catridgeTotal = isNaN(catridgeTotal) ? ('0' as any) : catridgeTotal;
    catridge = {
      ...catridge,
      total: catridgeTotal,
    };
    nextCatridges[index] = catridge;
    setCatridges([...nextCatridges]);
    let totalAll = 0;
    for (let i = 0; i < nextCatridges.length; i++) {
      totalAll += parseInt(nextCatridges[i].total);
    }
    setTotal(totalAll);
  };

  const onSubmitHandler = async () => {
    setLoading(true);
    try {
      if (!date) {
        throw new Error('Tanggal Isi Ulang tidak boleh kosong!');
      }
      let requestCatridges = catridges.map((item) => {
        let details = [];
        for (let i = 0; i < denominasiList.length; i++) {
          details.push({
            denominator_id: parseInt(
              item[`deno_${denominasiList[i].denominator_id}`].id
            ),
            value: parseInt(
              item[`deno_${denominasiList[i].denominator_id}`].value
            ),
          });
        }
        return {
          serial_number: item?.nomorSeri,
          sub_total: item?.total,
          type: 'IN',
          replenishment_cartridge_details: details,
        };
      });
      const response = await createReplenishment.mutateAsync({
        atmId: atm.id,
        datetime: formatRequestDateOnly(date),
        balance: total,
        catridges: requestCatridges,
      });
      setLoading(false);
      setAlert({
        show: true,
        message: response.message,
        isError: false,
        onBtnPress: () => navigate(-1),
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

  return (
    <div>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        onBtnPress={alert.onBtnPress}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
      />
      <h2 className='page-header header-detail-replenishment'>
        Inisiasi Isi Ulang
      </h2>
      <div className='row container-detail-replenishment'>
        <div className='col-8'>
          <Card className='card-detail-replenishment'>
            <div className='row info-detail-replenishment'>
              <div className='col-12' style={{ marginBottom: 10 }}>
                <TextInput
                  label='ATM'
                  readOnly
                  labelstyle={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#1A3650',
                  }}
                  style={{ fontSize: '16px' }}
                  value={atm.id + ' - ' + atm.name}
                />
              </div>
              <div className='col-6'>
                <TextInput
                  label='Penanggung Jawab'
                  readOnly
                  labelstyle={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#1A3650',
                  }}
                  style={{ fontSize: '16px' }}
                  value={user.name}
                />
              </div>
              <div className='col-6'>
                <TextInput
                  label='Saldo Awal'
                  readOnly
                  labelstyle={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#1A3650',
                  }}
                  style={{ fontSize: '16px' }}
                  value={formatRupiah(atm.saldo, '.')}
                />
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            <div className='row info-detail-replenishment'>
              <div className='col-12'>
                <h4 style={{ marginBottom: '10px' }}>Tanggal Isi Ulang</h4>
                <div style={{ width: 180 }}>
                  <DatePicker
                    label='Tanggal Isi Ulang'
                    date={date}
                    onchangeDate={(value: any) => setDate(value)}
                  />
                </div>
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            <div className='row info-detail-replenishment'>
              <div className='col-12'>
                <h4>Isi Ulang</h4>
              </div>
            </div>
            {catridges.map((item, index) => (
              <CatridgeForm
                key={index.toString()}
                index={index}
                item={item}
                showDelete={catridges.length > 1}
                onDelete={() => onDeleteCatridge(index)}
                onChange={(identifier: string, value: any) =>
                  onChangeInputCatridge(index, identifier, value)
                }
              />
            ))}
            <Button
              className='btn-default'
              title='+  Tambah Catridge'
              style={{ width: '100%', marginBottom: 20 }}
              onClick={onAddCatridge}
            />
            <div className='row container-detail-replenishment'>
              <div className='col-6'>
                <label className='total-detail-replanishment'>
                  Total Isi Ulang
                </label>
              </div>
              <div className='col-6' style={{ textAlign: 'right' }}>
                <label className='total-detail-replanishment'>
                  {formatRupiah(total, '.')}
                </label>
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            <div className='row container-detail-replenishment'>
              <div className='col-12' style={{ alignItems: 'flex-end' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    className='submit'
                    title='Submit'
                    onClick={onSubmitHandler}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
        <div className='col-4'></div>
      </div>
    </div>
  );
};

export default FormInisiasiUlang;
