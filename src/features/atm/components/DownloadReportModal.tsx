import Modal from '../../../components/modal/Modal';
import DatePicker from '../../../components/datepicker/DatePicker';
import Button from '../../../components/button/Button';

interface ModalDate {
  show: boolean;
  useHeader: boolean;
  title: string;
  dateRange: [Date | null, Date | null];
}

interface DownloadReportModalProps {
  modalDate: ModalDate;
  loading: boolean;
  onClose: () => void;
  onChangeDate: (date: [Date | null, Date | null]) => void;
  onDownload: () => void;
}

const DownloadReportModal = ({
  modalDate,
  loading,
  onClose,
  onChangeDate,
  onDownload,
}: DownloadReportModalProps) => {
  return (
    <Modal
      useHeader={modalDate.useHeader}
      show={modalDate.show}
      modalClosed={onClose}
      title={modalDate.title}
      style={{ top: 100, overflow: 'visible' }}
      className='modal-content-date col-25 col-md-4 col-sm-6 col-xm-4 col-xs-4'
    >
      <div className='row'>
        <div className='col-12'>
          <DatePicker
            selectsRange={true}
            date={modalDate.dateRange}
            onchangeDate={onChangeDate}
            label='Semua Tanggal'
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              title={loading ? 'Mengunduh...' : 'Unduh'}
              style={{ background: '#111827', marginTop: '20px' }}
              onClick={onDownload}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default DownloadReportModal;
