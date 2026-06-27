import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../../pages/main/inisiasi-ulang/lapor-inisiasiulang.css';

import Card from '../../../components/card/Card';
import Button from '../../../components/button/Button';
import DropZone from '../../../components/dropzone/DropZone';
import {
  formatDisplayDate,
  formatRupiah,
} from '../../../helpers/functionFormat';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import denominasiList from '../../../assets/JsonData/denominasi-list.json';
import CatridgeForm from '../../../components/catridge/CatridgeForm';
import { getReplenishmentDetail } from '../api/useReplenishmentDetail';
import { useReturnReplenishment } from '../api/useReturnReplenishment';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress?: (() => void) | null;
}

// The v5 class passed onDelete={() => this.onDeleteCatridge(index)} but never
// defined onDeleteCatridge; the report form renders its delete control (isReport
// is unset) yet a click threw. Preserved verbatim: undefined ref, same throw.
const onDeleteCatridge: any = undefined;

const LaporanInisiasiUlang = () => {
  useDocumentTitle('Laporan Inisiasi Ulang');
  const location = useLocation();
  const navigate = useNavigate();

  const returnReplenishment = useReturnReplenishment();

  const [id, setId] = useState('');
  const [atm, setAtm] = useState({ id: '', name: '', location: '' });
  const [userResponsible, setUserResponsible] = useState({ id: '', name: '-' });
  const [userChecked, setUserChecked] = useState({ id: '', name: '-' });
  const [tglInisiasi, setTglInisiasi] = useState<any>(new Date());
  const [saldoAwal, setSaldoAwal] = useState<any>('0');
  const [saldoIsi, setSaldoIsi] = useState<any>('0');
  const [total, setTotal] = useState<any>(0);
  const [catridges, setCatridges] = useState<any[]>([]);
  const [fileBukti, setFileBukti] = useState<any>(null);
  const [fileKerja, setFileKerja] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  const loadDetailReplenishment = useCallback(
    async (loadId: string) => {
      setLoading(true);
      try {
        const response = await getReplenishmentDetail(loadId);
        const detail = response.data;
        let nextCatridges = detail.replenishment_cartridges.map(
          (catridge: any) => {
            let cartridgeDetail: any = {};
            for (
              let i = 0;
              i < catridge?.replenishment_cartridge_details?.length;
              i++
            ) {
              cartridgeDetail = {
                ...cartridgeDetail,
                [`deno_${catridge?.replenishment_cartridge_details[i]?.denominator_id}`]:
                  {
                    id: catridge?.replenishment_cartridge_details[i]
                      ?.denominator_id,
                    value: 0,
                  },
              };
            }

            return {
              id: catridge.replenishment_cartridge_id,
              nomorSeri: catridge?.serial_number,
              type: 'OUT',
              total: 0,
              ...cartridgeDetail,
            };
          }
        );
        setLoading(false);
        setId(detail.replenishment_id);
        setAtm({
          id: detail.atm.atm_id,
          name: detail.atm.name,
          location: detail.atm.location,
        });
        setUserResponsible({
          id: detail.atm.updated_by,
          name: detail.pic.name,
        });
        setUserChecked({ id: detail.pic.created_by, name: detail.pic.name });
        setTglInisiasi(detail.created_at);
        setSaldoAwal(detail.beginning_balance);
        setSaldoIsi(detail.replenishment_balance);
        setCatridges(nextCatridges);
      } catch (error) {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (location && location.state) {
      const state: any = location.state;
      setId(state.replenishment_id);
      setAtm({
        id: state.atm.atm_id,
        name: state.atm.name,
        location: state.atm.location,
      });
      setUserResponsible({ id: state.atm.updated_by, name: '-' });
      setUserChecked({ id: '', name: '-' });
      setTglInisiasi(state.created_at);
      setSaldoAwal(state.beginning_balance);
      setSaldoIsi(state.replenishment_balance);
      setCatridges([]);
      setTotal(0);
      loadDetailReplenishment(state.replenishment_id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      let requestCatridges = catridges.map((item) => {
        let details = [];
        for (let i = 0; i < denominasiList.length; i++) {
          if (item[`deno_${denominasiList[i].denominator_id}`]) {
            details.push({
              denominator_id: parseInt(
                item[`deno_${denominasiList[i].denominator_id}`].id
              ),
              value: parseInt(
                item[`deno_${denominasiList[i].denominator_id}`].value
              ),
            });
          }
        }
        return {
          serial_number: item?.nomorSeri,
          sub_total: item?.total,
          type: 'OUT',
          replenishment_cartridge_details: details,
        };
      });
      const response = await returnReplenishment.mutateAsync({
        replenishmentId: id,
        total: total,
        fotoBukti: fileBukti,
        fotoKerja: fileKerja,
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
      <h2 className='page-header header-lapor-inisiasiulang'>
        Lapor Pengembalian Saldo Akhir
      </h2>
      <div className='row container-lapor-inisiasiulang'>
        <div className='col-8 col-md-12'>
          <Card className='card-detail-replenishment'>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-lapor-inisiasiulang'>
                  ID Replenishment
                </label>
              </div>
              <div className='col-8'>
                <label className='value-lapor-inisiasiulang'>{id}</label>
              </div>
            </div>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-lapor-inisiasiulang'>
                  Tgl. Inisiasi
                </label>
              </div>
              <div className='col-8'>
                <label className='value-lapor-inisiasiulang'>
                  {formatDisplayDate(tglInisiasi)}
                </label>
              </div>
            </div>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-lapor-inisiasiulang'>ATM</label>
              </div>
              <div className='col-8'>
                <label className='value-lapor-inisiasiulang'>
                  {atm.id} - {atm.name}
                </label>
              </div>
            </div>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-lapor-inisiasiulang'>
                  Penanggung Jawab
                </label>
              </div>
              <div className='col-8'>
                <label className='value-lapor-inisiasiulang'>
                  Narto Hidayat
                </label>
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-lapor-inisiasiulang'>Saldo Awal</label>
              </div>
              <div className='col-8'>
                <label className='value-lapor-inisiasiulang'>
                  {formatRupiah(saldoAwal, '.')}
                </label>
              </div>
            </div>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-lapor-inisiasiulang'>
                  Saldo Isi Ulang
                </label>
              </div>
              <div className='col-8'>
                <label className='value-lapor-inisiasiulang'>
                  {formatRupiah(saldoIsi, '.')}
                </label>
              </div>
            </div>
            <div className='hr-detail-replenishment' />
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
            <div className='row container-lapor-inisiasiulang'>
              <div className='col-6'>
                <label className='total-lapor-inisiasiulang'>
                  Total Isi Ulang
                </label>
              </div>
              <div className='col-6' style={{ textAlign: 'right' }}>
                <label className='total-lapor-inisiasiulang'>
                  {formatRupiah(total, '.')}
                </label>
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            <div className='row container-lapor-inisiasiulang'>
              <div className='col-12'>
                <h4 className='header-lapor-inisiasiulang'>
                  Dokumen Pendukung
                </h4>
                <div className='row' style={{ alignItems: 'flex-end' }}>
                  <div className='col-6'>
                    <DropZone
                      className='bukti_fotoAtm'
                      label='Bukti Foto Layar ATM'
                      file={fileBukti}
                      onChangeFile={(file: any) => setFileBukti(file)}
                    />
                  </div>
                  <div className='col-6'>
                    <DropZone
                      className='bukti_suratKerja'
                      label='Foto Surat Kerja'
                      file={fileKerja}
                      onChangeFile={(file: any) => setFileKerja(file)}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            <div className='row container-lapor-inisiasiulang'>
              <div className='col-12' style={{ alignItems: 'flex-end' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    className='send_report'
                    title='Kirim Laporan'
                    onClick={onSubmitHandler}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
        <div className='col-4' />
      </div>
    </div>
  );
};

export default LaporanInisiasiUlang;
