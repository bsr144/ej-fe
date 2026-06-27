import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../../../pages/main/kasus-selisih/detail-rekonsiliasi.css';

import Card from '../../../components/card/Card';
import StatusLabel from '../../../components/statuslabel/StatusLabel';
import Modal from '../../../components/modal/Modal';
import CatridgeRekonsiliasi from '../../../components/catridge/CatridgeRekonsiliasi';
import Loader from '../../../components/loader/Loader';
import denominasiList from '../../../assets/JsonData/denominasi-list.json';
import {
  formatDisplayDate,
  formatRupiah,
} from '../../../helpers/functionFormat';
import CatridgeModal from '../../../components/catridge/CatridgeModal';
import { tableFunction } from '../../../helpers/functionEJ';
import TextInput from '../../../components/textInput/TextInput';
import Button from '../../../components/button/Button';
import { getReplenishmentDetail } from '../api/useReplenishmentDetail';
import {
  useAddNotesReplenishment,
  useMarkDoneReplenishment,
} from '../api/useReplenishmentActions';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
  onBtnPress?: (() => void) | null;
  onBackPress?: (() => void) | null;
}

interface ModalState {
  show: boolean;
  useHeader: boolean;
  title: any;
  body: any;
}

const AddNotesReplenisment = () => {
  useDocumentTitle('Catatan Replenishment');
  const { id: routeId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const addNotes = useAddNotesReplenishment();
  const markDone = useMarkDoneReplenishment();

  const [id, setId] = useState('');
  const [atm, setAtm] = useState({ id: '', name: '', location: '' });
  const [userResponsible, setUserResponsible] = useState({ id: '', name: '-' });
  const [userChecked, setUserChecked] = useState({ id: '', name: '-' });
  const [tglInisiasi, setTglInisiasi] = useState<any>(new Date());
  const [tglLapor, setTglLapor] = useState<any>(new Date());
  const [saldoAwal, setSaldoAwal] = useState<any>('0');
  const [saldoIsi, setSaldoIsi] = useState<any>('0');
  const [saldoEJ, setSaldoEJ] = useState<any>('0');
  const [saldoAkhir, setSaldoAkhir] = useState<any>('0');
  const [catridges, setCatridges] = useState<any[]>([]);
  const [status, setStatus] = useState('');
  const [catatan, setCatatan] = useState<any>('-');
  const [fotoBukti, setFotoBukti] = useState<any>(null);
  const [fotoKerja, setFotoKerja] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [alert, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });
  const [modal, setModal] = useState<ModalState>({
    show: false,
    useHeader: false,
    title: null,
    body: null,
  });

  const loadDetailReplenishment = useCallback(async (loadId: string) => {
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
      const response = await getReplenishmentDetail(loadId);
      const responseCatridges = response.data.replenishment_cartridges;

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
                  ?.denominator_id
              ].value,
          });
        }
        catridge = {
          ...catridge,
          [responseCatridges[i]?.serial_number]: {
            ...catridge[responseCatridges[i]?.serial_number],
            [responseCatridges[i]?.type]: {
              ...responseCatridges[i],
              replenishment_cartridge_details: denoList,
            },
          },
        };
      }

      let nextCatridges = Object.keys(catridge).map((item) => {
        return catridge[item];
      });

      setId(response.data.replenishment_id);
      setAtm({
        id: response.data.atm.atm_id,
        name: response.data.atm.name,
        location: response.data.atm.location,
      });
      setUserResponsible({
        id: response.data.atm.updated_by,
        name: response.data.pic.name,
      });
      setUserChecked({
        id: response.data.pic.created_by,
        name: response.data.pic.name,
      });
      setTglInisiasi(response.data.created_at);
      setTglLapor(response.data.updated_at);
      setSaldoAwal(response.data.beginning_balance);
      setSaldoIsi(response.data.replenishment_balance);
      setSaldoEJ(response.data.ej_balance);
      setSaldoAkhir(response.data.return_balance);
      setCatridges(nextCatridges);
      setStatus(response.data.status);
      setCatatan(response.data.notes);
      setFotoBukti(response.data.bukti_foto_layar_image_url);
      setFotoKerja(response.data.surat_kerja_image_url);
      setLoading(false);
    } catch (error: any) {
      window.alert(error.message);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (routeId) {
      loadDetailReplenishment(routeId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeId]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onAddNotesReplenishment = async () => {
    setLoading(true);
    try {
      await addNotes.mutateAsync({ replenishmentId: id, notes: catatan });
      const newReponse = await markDone.mutateAsync(id);
      setLoading(false);
      setAlert({
        show: true,
        message: newReponse.message,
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
            : new URL(
                '../../../assets/images/example-photo.png',
                import.meta.url
              ).href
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
                  {formatDisplayDate(tglInisiasi)}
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
                <label className='value-detail-rekonsiliasi'>
                  {atm.id} - {atm.name}
                </label>
              </div>
            </div>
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
                  {formatRupiah(0, '.')}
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
                {formatDisplayDate(tglLapor)}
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
                isLast={catridges.length === idx + 1}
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
                  bukti_foto_layar_atm.jpg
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
                  foto-surat-kerja_narto-hidayat.jpg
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
                  <TextInput
                    type='textarea'
                    value={catatan}
                    onChange={(e: any) => setCatatan(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </Card>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              style={{ marginRight: 10 }}
              className='btn-default'
              title='Tolak'
              onClick={() => navigate(-1)}
            />
            <Button title='Kirim' onClick={() => navigate(-1)} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddNotesReplenisment;
