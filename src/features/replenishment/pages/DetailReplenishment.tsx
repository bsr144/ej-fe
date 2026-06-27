import { useCallback, useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import '../../../pages/main/inisiasi-ulang/detail-replenishment.css';

import Card from '../../../components/card/Card';
import StatusLabel from '../../../components/statuslabel/StatusLabel';
import {
  formatDisplayDate,
  formatRupiah,
} from '../../../helpers/functionFormat';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import denominasiList from '../../../assets/JsonData/denominasi-list.json';
import Button from '../../../components/button/Button';
import { tableFunction } from '../../../helpers/functionEJ';
import { getReplenishmentDetail } from '../api/useReplenishmentDetail';
import {
  useApproveReplenishment,
  useRejectReplenishment,
} from '../api/useReplenishmentActions';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress?: (() => void) | null;
  onBackPress?: (() => void) | null;
}

const DetailReplenishment = () => {
  useDocumentTitle('Detail Replenishment');
  const { id: routeId } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const profile = useSelector((state: any) => state.auth.profile);

  const approveReplenishment = useApproveReplenishment();
  const rejectReplenishment = useRejectReplenishment();

  const [id, setId] = useState('');
  const [atm, setAtm] = useState({
    id: '',
    name: '',
    key: '',
    label: '',
    location: '',
  });
  const [userResponsible, setUserResponsible] = useState({ id: '', name: '-' });
  const [userChecked, setUserChecked] = useState({ id: '', name: '-' });
  const [tglInisiasi, setTglInisiasi] = useState<any>(new Date());
  const [saldoAwal, setSaldoAwal] = useState<any>('0');
  const [saldoIsi, setSaldoIsi] = useState<any>('0');
  const [catridges, setCatridges] = useState<any[]>([]);
  const [status, setStatus] = useState('');
  const [catatan, setCatatan] = useState<any>('-');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  useEffect(() => {
    if (location && location.state) {
      const state: any = location.state;
      setId(state.replenishment_id);
      setAtm({
        id: state.atm.atm_id,
        name: state.atm.name,
        key: state.atm.atm_key,
        label: state.atm.atm_label,
        location: state.atm.location,
      });
      setUserResponsible({ id: state.atm.updated_by, name: '-' });
      setUserChecked({ id: '', name: '-' });
      setTglInisiasi(state.created_at);
      setSaldoAwal(state.beginning_balance);
      setSaldoIsi(state.replenishment_balance);
      setCatridges([]);
      setStatus('');
      setCatatan('-');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDetailReplenishment = useCallback(async (loadId: string) => {
    setLoading(true);
    try {
      const response = await getReplenishmentDetail(loadId);
      const detail = response.data;

      setId(detail.replenishment_id);
      setAtm({
        id: detail.atm.atm_id,
        name: detail.atm.name,
        key: detail.atm.atm_key,
        label: detail.atm.atm_label,
        location: detail.atm.location,
      });
      setUserResponsible({
        id: detail.atm.updated_by,
        name: detail.pic.name,
      });
      setUserChecked({ id: detail.pic.created_by, name: detail.pic.name });
      setTglInisiasi(detail.replenishment_datetime);
      setSaldoAwal(detail.beginning_balance);
      setSaldoIsi(detail.replenishment_balance);
      setCatridges(detail.replenishment_cartridges);
      setStatus(detail.status);
      setCatatan(detail.notes ? detail.notes : '-');
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (routeId) {
      loadDetailReplenishment(routeId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeId]);

  const onApproveReplenishment = async () => {
    setLoading(true);
    try {
      const response = await approveReplenishment.mutateAsync(id);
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

  const onRejectReplenishment = async () => {
    setLoading(true);
    try {
      const response = await rejectReplenishment.mutateAsync(id);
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

  return (
    <div>
      <Loader show={loading} />
      <Alert
        show={alert.show}
        message={alert.message}
        isError={alert.isError}
        onBtnPress={alert.onBtnPress}
        onBackPress={alert.onBackPress}
        modalClosed={() => setAlert((prev) => ({ ...prev, show: false }))}
      />
      <h2 className='page-header header-detail-replenishment'>
        Detail Replenishment
      </h2>
      <div className='row container-detail-replenishment'>
        <div className='col-8'>
          <Card className='card-detail-replenishment'>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-detail-replenishment'>
                  ID Replenishment
                </label>
              </div>
              <div className='col-8'>
                <label className='value-detail-replenishment'>{id}</label>
              </div>
            </div>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-detail-replenishment'>
                  Tgl. Inisiasi
                </label>
              </div>
              <div className='col-8'>
                <label className='value-detail-replenishment'>
                  {formatDisplayDate(tglInisiasi)}
                </label>
              </div>
            </div>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-detail-replenishment'>ATM</label>
              </div>
              <div className='col-8'>
                <label className='value-detail-replenishment'>{atm.name}</label>
              </div>
            </div>
            {atm.key && (
              <div className='row info-detail-rekonsiliasi'>
                <div className='col-4 col-md-12 col-sm-12'>
                  <label className='label-detail-rekonsiliasi'>
                    IP Address ATM
                  </label>
                </div>
                <div className='col-8 col-md-12 col-sm-12'>
                  <label className='value-detail-rekonsiliasi'>{atm.key}</label>
                </div>
              </div>
            )}
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-detail-replenishment'>
                  Penanggung Jawab
                </label>
              </div>
              <div className='col-8'>
                <label className='value-detail-replenishment'>
                  {userResponsible.name}
                </label>
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-detail-replenishment'>Saldo Awal</label>
              </div>
              <div className='col-8'>
                <label className='value-detail-replenishment'>
                  {formatRupiah(saldoAwal, '.')}
                </label>
              </div>
            </div>
            <div className='row info-detail-replenishment'>
              <div className='col-4'>
                <label className='label-detail-replenishment'>
                  Saldo Isi Ulang
                </label>
              </div>
              <div className='col-8'>
                <label className='value-detail-replenishment'>
                  {formatRupiah(saldoIsi, '.')}
                </label>
                {/* <label className="value-detail-replenishment a-label-detail-replenishment">Lihat Ringkasan</label> */}
              </div>
            </div>
            <div className='hr-detail-replenishment' />
            {catridges.map((catridge, index) => (
              <div
                className='row container-detail-replenishment'
                key={catridge.replenishment_cartridge_id}
              >
                <div className='col-12'>
                  <Card className='card-detail-replenishment'>
                    <h4 className='header-detail-replenishment'>
                      Catridge: {index + 1}
                    </h4>
                    <div className='row'>
                      <div className='col-6'>
                        <div className='label-detail-replenishment'>
                          Nomor Seri
                        </div>
                        <div className='value-detail-replenishment'>
                          {catridge?.serial_number}
                        </div>
                      </div>
                      <div className='col-6'>
                        <div className='label-detail-replenishment'>
                          Denominasi
                        </div>
                        {catridge?.replenishment_cartridge_details?.map(
                          (detail: any) => {
                            let deno = denominasiList.find(
                              (item) =>
                                item.denominator_id === detail.denominator_id
                            );
                            return (
                              <div
                                className='row'
                                key={detail.replenishment_cartridge_detail_id}
                              >
                                <div className='col-6'>
                                  <label className='value-detail-replenishment'>
                                    {deno
                                      ? formatRupiah(deno.value, '.')
                                      : 'Rp 100.000'}{' '}
                                    x
                                  </label>
                                </div>
                                <div
                                  className='col-6'
                                  style={{ textAlign: 'right' }}
                                >
                                  <label className='label-detail-replenishment'>
                                    {detail.value} Lembar
                                  </label>
                                </div>
                              </div>
                            );
                          }
                        )}
                        <div className='hr-detail-replenishment' />
                        <div className='row'>
                          <div className='col-4'>
                            <label className='value-detail-replenishment'>
                              Subtotal
                            </label>
                          </div>
                          <div className='col-8' style={{ textAlign: 'right' }}>
                            <label className='label-detail-replenishment'>
                              {catridge?.sub_total
                                ? formatRupiah(catridge?.sub_total, '.')
                                : 0}
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            ))}
            <div className='row container-detail-replenishment'>
              <div className='col-6'>
                <label className='total-detail-replanishment'>
                  Total Isi Ulang
                </label>
              </div>
              <div className='col-6' style={{ textAlign: 'right' }}>
                <label className='total-detail-replanishment'>
                  {formatRupiah(saldoIsi, '.')}
                </label>
              </div>
            </div>
          </Card>
          {profile.roleId === 1 && status === 'REPLENISHMENT_ST_01' && (
            <div className='container-button-detail-replanishment'>
              <Button
                className='button-detail-replanishment btn-default action_tolak'
                title='Tolak'
                onClick={onRejectReplenishment}
              />
              <Button
                className='button-detail-replanishment action_setuju'
                title='Setujui'
                onClick={onApproveReplenishment}
              />
            </div>
          )}
        </div>
        <div className='col-4'>
          <Card className='card-detail-replenishment'>
            <div className='info-right-detail-replenishment'>
              <div className='label-detail-replenishment'>
                Status Rekonsiliasi
              </div>
              {status ? (
                tableFunction.checkingStatus(status)
              ) : (
                <StatusLabel type='process' label='Diperiksa' />
              )}
            </div>
            {/* <div className="info-right-detail-replenishment">
                                <div className="label-detail-replenishment">Tanggal Lapor</div>
                                <div className="value-detail-replenishment">01/02/2021, 09.30</div>
                            </div> */}
            <div className='info-right-detail-replenishment'>
              <div className='label-detail-replenishment'>Diperiksa Oleh</div>
              <div className='value-detail-replenishment'>
                {userChecked.name}
              </div>
            </div>
            <div className='info-right-detail-replenishment'>
              <div className='label-detail-replenishment'>Catatan</div>
              <div className='value-detail-replenishment'>{catatan}</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DetailReplenishment;
