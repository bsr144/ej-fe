import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import '../../../pages/main/rekonsiliasi/detail-rekonsiliasi.css';

import Card from '../../../components/card/Card';
import StatusLabel from '../../../components/statuslabel/StatusLabel';
import Modal from '../../../components/modal/Modal';
import CatridgeRekonsiliasi from '../../../components/catridge/CatridgeRekonsiliasi';
import Loader from '../../../components/loader/Loader';
import denominasiList from '../../../assets/JsonData/denominasi-list.json';
import {
  formatUTCDisplayDate,
  formatRupiah,
  getFilenameFromUrl,
} from '../../../helpers/functionFormat';
import CatridgeModal from '../../../components/catridge/CatridgeModal';
import { tableFunction } from '../../../helpers/functionEJ';
import Button from '../../../components/button/Button';
import Alert from '../../../components/alert/Alert';
import {
  useApproveReconciliation,
  useMarkDoneReplenishment,
  useReplenishmentDetail,
} from '../api/useReplenishmentDetail';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress: (() => void) | null;
  onBackPress: (() => void) | null;
}

interface ModalState {
  show: boolean;
  useHeader: boolean;
  title: any;
  body: any;
}

const DetailRekonsiliasi = () => {
  useDocumentTitle('Detail Rekonsiliasi');
  const { id: routeId } = useParams<{ id: string }>();
  const authUser = useSelector((state: any) => state.auth);

  const replenishmentDetail = useReplenishmentDetail(routeId ?? '');
  const approveReconciliation = useApproveReconciliation();
  const markDone = useMarkDoneReplenishment();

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
  const [tglLapor, setTglLapor] = useState<any>(new Date());
  const [saldoAwal, setSaldoAwal] = useState<any>('0');
  const [saldoIsi, setSaldoIsi] = useState<any>('0');
  const [saldoEJ, setSaldoEJ] = useState<any>('0');
  const [saldoAkhir, setSaldoAkhir] = useState<any>('0');
  const [selisih, setSelisih] = useState<any>('0');
  const [catridges, setCatridges] = useState<any[]>([]);
  const [status, setStatus] = useState('');
  const [catatan, setCatatan] = useState<any>('-');
  const [fotoBukti, setFotoBukti] = useState<any>(null);
  const [fotoKerja, setFotoKerja] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
    onBtnPress: null,
    onBackPress: null,
  });
  const [modal, setModal] = useState<ModalState>({
    show: false,
    useHeader: false,
    title: null,
    body: null,
  });

  const loadDetailReplenishment = useCallback(
    async (loadId: string, nextStatus?: string) => {
      setLoading(true);
      try {
        let deno: any = {};
        for (let i = 0; i < denominasiList.length; i++) {
          deno = {
            ...deno,
            [denominasiList[i].denominator_id]: {
              ...denominasiList[i],
            },
          };
        }
        const response = await replenishmentDetail.refetch();
        const detail = response.data?.data;
        const responseCatridges = Array.isArray(
          detail.replenishment_cartridges
        )
          ? detail.replenishment_cartridges
          : [];

        let catridge: any = {};
        for (let i = 0; i < responseCatridges.length; i++) {
          let denoList: any[] = [];
          for (
            let d = 0;
            d < responseCatridges[i]?.replenishment_cartridge_details?.length;
            d++
          ) {
            denoList.push({
              ...responseCatridges[i]?.replenishment_cartridge_details[d],
              denoValue:
                deno[
                  responseCatridges[i]?.replenishment_cartridge_details[d]
                    .denominator_id
                ].value,
            });
          }

          catridge = {
            ...catridge,
            [responseCatridges[i]?.serial_number
              ? responseCatridges[i]?.serial_number
              : '0']: {
              ...catridge[
                responseCatridges[i]?.serial_number
                  ? responseCatridges[i]?.serial_number
                  : '0'
              ],
              [responseCatridges[i].type]: {
                ...responseCatridges[i],
                replenishment_cartridge_details: denoList,
              },
            },
          };
        }

        const nextCatridges = Object.keys(catridge).map((item) => {
          return catridge[item];
        });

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
        setTglLapor(detail.updated_at);
        setSaldoAwal(detail.beginning_balance);
        setSaldoIsi(detail.replenishment_balance);
        setSaldoEJ(detail.ej_balance);
        setSaldoAkhir(detail.return_balance);
        setSelisih(detail.difference_balance);
        setCatridges(nextCatridges);
        setStatus(nextStatus ? nextStatus : detail.status);
        setCatatan(detail.notes);
        setFotoBukti(detail.bukti_foto_layar_image_url);
        setFotoKerja(detail.surat_kerja_image_url);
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
    },
    [replenishmentDetail]
  );

  useEffect(() => {
    if (routeId) {
      loadDetailReplenishment(routeId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeId]);

  const onApprove = async () => {
    setLoading(true);
    try {
      await approveReconciliation.mutateAsync(id);
      setLoading(false);
      setAlert({
        show: true,
        message: 'Sukses',
        isError: false,
        onBtnPress: () => {
          setAlert((prev) => ({ ...prev, show: false }));
          loadDetailReplenishment(id);
        },
        onBackPress: () => {
          setAlert((prev) => ({ ...prev, show: false }));
          loadDetailReplenishment(id);
        },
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

  const onMarkDone = async () => {
    setLoading(true);
    try {
      await markDone.mutateAsync(id);
      setLoading(false);
      setAlert({
        show: true,
        message: 'response.message',
        isError: false,
        onBtnPress: () => {
          setAlert((prev) => ({ ...prev, show: false }));
          loadDetailReplenishment(id);
        },
        onBackPress: () => {
          setAlert((prev) => ({ ...prev, show: false }));
          loadDetailReplenishment(id);
        },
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

  const openModalRingkasan = () => {
    const body = (
      <div className='row'>
        <div className='col-12'>
          {catridges.map((catridge, idx) => (
            <CatridgeModal key={idx.toString()} item={catridge['IN']} />
          ))}
        </div>
      </div>
    );

    setModal((prev) => ({
      ...prev,
      show: true,
      useHeader: true,
      title: 'Rincian Inisiasi Isi Ulang',
      body: body,
    }));
  };

  const openModalPhoto = (altName: string, image: any) => {
    const body = (
      <img
        alt={altName}
        style={{ width: '100%', height: '100%' }}
        src={
          image
            ? image
            : new URL('../../../assets/images/example-photo.png', import.meta.url)
                .href
        }
      />
    );
    setModal((prev) => ({
      ...prev,
      show: true,
      useHeader: false,
      title: null,
      body: body,
    }));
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
      <Modal
        useHeader={modal.useHeader}
        show={modal.show}
        modalClosed={() => setModal((prev) => ({ ...prev, show: false }))}
        title={modal.title}
        body={modal.body}
      />
      <h2 className='page-header header-detail-rekonsiliasi'>
        Detail Rekonsiliasi
      </h2>
      <div className='row container-detail-rekonsiliasi'>
        <div className='col-8 col-sm-12'>
          <Card className='card-detail-rekonsiliasi'>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12'>
                <label className='label-detail-rekonsiliasi'>
                  ID Replenishment
                </label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>{id}</label>
              </div>
            </div>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>
                  Tgl. Inisiasi
                </label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>
                  {formatUTCDisplayDate(tglInisiasi)}
                </label>
              </div>
            </div>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>
                  Penanggung Jawab
                </label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>
                  {userResponsible.name}
                </label>
              </div>
            </div>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>ATM</label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>{atm.name}</label>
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
            <div className='hr-detail-rekonsiliasi' />
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>Saldo Awal</label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>
                  {formatRupiah(saldoAwal, '.')}
                </label>
              </div>
            </div>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>
                  Saldo Isi Ulang
                </label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>
                  {formatRupiah(saldoIsi, '.')}
                </label>
                <label
                  onClick={openModalRingkasan}
                  className='value-detail-rekonsiliasi a-label-detail-rekonsiliasi'
                >
                  Lihat Ringkasan
                </label>
              </div>
            </div>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>
                  Saldo Jurnal Elektronik
                </label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>
                  {formatRupiah(saldoEJ, '.')}
                </label>
              </div>
            </div>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>
                  Saldo Akhir Cek Fisik
                </label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>
                  {formatRupiah(saldoAkhir, '.')}
                </label>
              </div>
            </div>
            <div className='row info-detail-rekonsiliasi'>
              <div className='col-4 col-md-12 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>Selisih</label>
              </div>
              <div className='col-8 col-md-12 col-sm-12'>
                <label className='value-detail-rekonsiliasi text-red-detail-rekonsiliasi'>
                  {formatRupiah(selisih ? selisih : 0, '.')}
                </label>
              </div>
            </div>
          </Card>
        </div>
        <div className='col-4 col-sm-12'>
          <Card className='card-detail-rekonsiliasi'>
            <div className='info-right-detail-rekonsiliasi'>
              <div className='label-detail-rekonsiliasi'>
                Status Rekonsiliasi
              </div>
              {status ? (
                tableFunction.checkingStatus(status)
              ) : (
                <StatusLabel type='process' label='Diperiksa' />
              )}
            </div>
            <div className='info-right-detail-rekonsiliasi'>
              <div className='label-detail-rekonsiliasi'>Tanggal Lapor</div>
              <div className='value-detail-rekonsiliasi'>
                {formatUTCDisplayDate(tglLapor)}
              </div>
            </div>
            <div className='info-right-detail-rekonsiliasi'>
              <div className='label-detail-rekonsiliasi'>Diperiksa Oleh</div>
              <div className='value-detail-rekonsiliasi'>
                {userChecked.name}
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className='row container-detail-rekonsiliasi'>
        <div className='col-12'>
          <Card className='card-detail-rekonsiliasi'>
            {catridges.map((item, idx) => (
              <CatridgeRekonsiliasi
                key={idx.toString()}
                item={item}
                index={idx + 1}
                isLast={
                  catridges && catridges.length
                    ? catridges.length
                    : 0 === idx + 1
                }
              />
            ))}
          </Card>
        </div>
      </div>
      <div className='row container-detail-rekonsiliasi'>
        <div className='col-12'>
          <Card className='card-detail-rekonsiliasi'>
            <h4 className='header-detail-rekonsiliasi'>Dokumen</h4>

            <div className='row' style={{ marginBottom: 10 }}>
              <div className='col-3 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>
                  Bukti Foto Layar ATM
                </label>
              </div>
              <div className='col-9 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>
                  {fotoBukti ? getFilenameFromUrl(fotoBukti) : 'Kosong'}
                </label>
                <label
                  className='value-detail-rekonsiliasi a-label-detail-rekonsiliasi'
                  onClick={() => openModalPhoto('bukti_layar_atm', fotoBukti)}
                >
                  Lihat
                </label>
              </div>
            </div>
            <div className='row' style={{ marginBottom: 10 }}>
              <div className='col-3 col-sm-12'>
                <label className='label-detail-rekonsiliasi'>
                  Foto Surat Kerja
                </label>
              </div>
              <div className='col-9 col-sm-12'>
                <label className='value-detail-rekonsiliasi'>
                  {fotoKerja ? getFilenameFromUrl(fotoKerja) : 'Kosong'}
                </label>
                <label
                  className='value-detail-rekonsiliasi a-label-detail-rekonsiliasi'
                  onClick={() => openModalPhoto('foto_surat_kerja', fotoKerja)}
                >
                  Lihat
                </label>
              </div>
            </div>
          </Card>
        </div>
      </div>
      <div className='row container-detail-rekonsiliasi'>
        <div className='col-12'>
          <Card className='card-detail-rekonsiliasi'>
            <div className='row'>
              <div className='col-12'>
                <div className='label-detail-rekonsiliasi'>Catatan</div>
              </div>
              <div className='col-12'>
                <div className='value-detail-rekonsiliasi'>
                  {catatan ? catatan : '-'}
                </div>
              </div>
            </div>
          </Card>
          {authUser.profile.roleId === 1 &&
            status === 'REPLENISHMENT_ST_03' && (
              <div className='row container-detail-replenishment'>
                <div className='col-12' style={{ alignItems: 'flex-end' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      className='submit'
                      title='Setuju'
                      onClick={onApprove}
                    />
                  </div>
                </div>
              </div>
            )}
          {authUser.profile.roleId === 1 &&
            status === 'REPLENISHMENT_ST_06' && (
              <div className='row container-detail-replenishment'>
                <div className='col-12' style={{ alignItems: 'flex-end' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      className='submit'
                      title='Mark As Done'
                      onClick={onMarkDone}
                    />
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default DetailRekonsiliasi;
