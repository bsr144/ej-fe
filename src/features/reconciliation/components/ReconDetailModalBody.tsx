import { BlobProvider } from '@react-pdf/renderer';
import { ReactComponent as ArrowRightSvg } from '../../../assets/icons/arrow-right.svg';
import { ReactComponent as PrintSvg } from '../../../assets/icons/print.svg';
import Button from '../../../components/button/Button';
import { tableFunction } from '../../../helpers/functionEJ';
import {
  formatRequestDateReconUTC,
  formatRequestDateTimeUTC,
  formatRupiah,
} from '../../../helpers/functionFormat';
import { renderReconPDF } from './reconPdf';

interface ReconDetailModalBodyProps {
  data: any;
  isError: boolean;
  atmId: string | null;
  onSeeFailed: (datetime: string) => void;
}

const ReconDetailModalBody = ({
  data,
  isError,
  atmId,
  onSeeFailed,
}: ReconDetailModalBodyProps) => {
  let pembeda: any[] = [];
  pembeda.push(data.source);
  if (data.pembeda !== null) {
    pembeda = [...pembeda, ...data.pembeda];
  }
  const notes = data.notes.replace(/",|{|}/g, '"\n');
  const notesClean = notes.replace(/"/g, '');

  return (
    <div className='row'>
      <div className='col-12' style={{ marginBottom: 10 }}>
        <div className='row'>
          <div className='col-3'>Nomor Resi</div>
          <div className='col-1'>:</div>
          <div className='col-8'>{data.resi_number}</div>
        </div>
      </div>
      <div className='col-12' style={{ marginBottom: 10 }}>
        <div className='row'>
          <div className='col-3'>Tanggal</div>
          <div className='col-1'>:</div>
          <div className='col-8'>{formatRequestDateReconUTC(data.date_time)}</div>
        </div>
      </div>
      <div className='col-12' style={{ marginBottom: 10 }}>
        <div className='row'>
          <div className='col-3'>Jumlah</div>
          <div className='col-1'>:</div>
          <div className='col-8'>{formatRupiah(data.total, '.')}</div>
        </div>
      </div>
      <div className='col-12' style={{ marginBottom: 10 }}>
        <div className='row'>
          <div className='col-3'>Tipe Transaksi</div>
          <div className='col-1'>:</div>
          <div className='col-8'>{data.type}</div>
        </div>
      </div>
      <div className='col-12' style={{ marginBottom: 10 }}>
        <div className='row'>
          <div className='col-3'>File ID</div>
          <div className='col-1'>:</div>
          <div className='col-8'>#{data.transaction_id}</div>
        </div>
      </div>
      <div className='col-12' style={{ marginBottom: 20 }}>
        <div className='row'>
          <div className='col-3'>Pembeda</div>
          <div className='col-1'>:</div>
          <div className='col-8'>
            {tableFunction.checkingPembeda(pembeda, {
              display: 'flex',
            })}
          </div>
        </div>
      </div>
      <div className='col-12' style={{ marginBottom: 10 }}>
        <div
          className='title-failed-trx'
          style={{
            position: 'static',
            display: 'flex',
            justifyItems: 'center',
            marginTop: 10,
            marginBottom: 10,
          }}
          onClick={() => {
            onSeeFailed(
              `/rekonsiliasi-dokumen-fail/${formatRequestDateTimeUTC(
                data.date_time
              )}/${atmId}&with-datetime=true`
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
      {isError && (
        <div
          className='col-12'
          style={{
            border: '1px solid #ccc',
            margin: '0px 15px 0px 15px',
            borderRadius: 10,
            padding: 10,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              marginBottom: 5,
              fontWeight: 'bold',
            }}
          >
            Error
          </div>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sapien,
            nulla scelerisque vulputate aliquet amet tristique. Eu etiam urna
            imperdiet quam ullamcorper ornare. Neque, nisi, ultrices duis amet,
            porttitor commodo. Enim ut sed ultricies euismod congue vitae, arcu
            commodo.
          </p>
        </div>
      )}
      <div
        className='col-12'
        style={{
          border: '1px solid #ccc',
          margin: '0px 15px 0px 15px',
          borderRadius: 10,
          padding: 10,
          overflow: 'auto',
        }}
      >
        <div
          className='row col-12'
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ marginBottom: 10, fontWeight: 'bold' }}>Catatan</div>
          <div style={{ marginRight: -20 }}>
            <BlobProvider document={renderReconPDF(notesClean)}>
              {({ url }) => (
                <Button
                  style={{ padding: '2px 4px 1px 4px', marginLeft: 10 }}
                  title={<PrintSvg style={{ height: 20, width: 20 }} />}
                  onClick={async () => {
                    const win = window.open(url ?? '', '_blank');
                    win?.focus();
                  }}
                />
              )}
            </BlobProvider>
          </div>
        </div>
        <pre>{notesClean}</pre>
      </div>
    </div>
  );
};

export default ReconDetailModalBody;
