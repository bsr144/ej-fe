import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ReactComponent as ArrowLeftSvg } from '../../../assets/icons/arrow-left.svg';
import Button from '../../../components/button/Button';
import Loader from '../../../components/loader/Loader';
import Table from '../../../components/table/Table';
import {
  formatRequestDateReconUTC,
  formatRupiah,
} from '../../../helpers/functionFormat';
import { useReconDocByDate } from '../api/useReconDocByDate';
import '../../../pages/main/rekonsiliasi/rekonsiliasi-dokumen.css';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

const RekonsiliasiDokumenTgl = () => {
  useDocumentTitle('Rekonsiliasi Dokumen');
  const location = useLocation();
  const navigate = useNavigate();
  const profile = useSelector((state: any) => state.auth.profile);
  const locationState = (location.state ?? {}) as {
    date?: string;
    atmLabel?: string;
  };

  const date = locationState.date ?? '';
  const atmLabel = locationState.atmLabel ?? '';

  const { data: documents, isFetching } = useReconDocByDate({
    date,
    branchId: profile?.branchId,
    atmLabel,
  });

  const formatTable = (data: any[]) => {
    let newInisiasiList: any[] = [];
    if (data) {
      newInisiasiList = data.map((item) => {
        return {
          id: item.atm_id,
          aksi: (
            <Button
              title='Detail'
              onClick={() =>
                navigate(`/rekonsiliasi-dokumen/${date}/${item.atm_id}`, {
                  state: {
                    date: date,
                    atmId: item.atm_id,
                    atmName: `${item.atm_name} (${item.atm_label})`,
                  },
                })
              }
              style={{ width: '100%' }}
            />
          ),
          idComponent: (
            <label
              className='id-dashboard'
              onClick={() =>
                navigate(`/atm/${item.atm_id}`, {
                  state: { ...item, id: item.atm_id },
                })
              }
            >
              <div style={{ color: '#4991F2' }}>{item.atm_id}</div>
            </label>
          ),
          atm_label: item.atm_label,
          atmName: `${item.atm_name} (${item.atm_label})`,
          missMatch: formatRupiah(item.amount, '.'),
        };
      });
    }

    return newInisiasiList;
  };

  const columns = useMemo(
    () => [
      { name: 'Aksi', style: { width: '15%' } },
      { name: 'ID ATM', style: { width: '15%' } },
      { name: 'Terminal ID', style: { width: '15%' } },
      { name: 'ATM', style: { width: 450 } },
      { name: 'Amount Missmatch', style: { width: 300 } },
    ],
    []
  );

  return (
    <div>
      <Loader show={isFetching} />
      <div className='back-rekon-doc' onClick={() => navigate(-1)}>
        <ArrowLeftSvg
          className='arrow-back-rekon-doc'
          stroke={'#667AB3'}
          width={20}
          height={20}
        />
        <div className='label-back-rekon-doc'>Kembali</div>
      </div>
      <h3
        className='page-header header-detail-rekonsiliasi'
        style={{ color: '#092540' }}
      >
        {formatRequestDateReconUTC(date)}
      </h3>
      <div className='row' style={{ marginTop: '20px' }}>
        <div className='col-12'>
          <h4
            className='title-rekon-doc'
            style={{ marginTop: 15, marginBottom: 15 }}
          >
            Tidak Sesuai
          </h4>
          <Table columns={columns} data={formatTable(documents)} />
        </div>
      </div>
    </div>
  );
};

export default RekonsiliasiDokumenTgl;
