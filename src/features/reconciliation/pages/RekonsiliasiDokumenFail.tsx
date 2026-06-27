import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { formatRequestDateV2 } from '../../../helpers/functionFormat';
import Loader from '../../../components/loader/Loader';
import { ReactComponent as ArrowLeftSvg } from '../../../assets/icons/arrow-left.svg';
import Table from '../../../components/table/Table';
import Button from '../../../components/button/Button';
import { ReactComponent as EyeSvg } from '../../../assets/icons/eye-line.svg';
import { ReactComponent as PrintSvg } from '../../../assets/icons/print.svg';
import Modal from '../../../components/modal/Modal';
import { BlobProvider, Document, Page, Text, View } from '@react-pdf/renderer';
import { useReconFailed } from '../api/useReconFailed';
import '../../../pages/main/rekonsiliasi/rekonsiliasi-dokumen.css';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

interface ModalState {
  show: boolean;
  body: any;
}

const renderPDF = (data: any) => {
  return (
    <Document>
      <Page
        size='A4'
        style={{
          display: 'flex',
          paddingVertical: 25,
          paddingHorizontal: 30,
        }}
      >
        <View>
          <Text style={{ fontSize: 9 }}>{data}</Text>
        </View>
      </Page>
    </Document>
  );
};

const RekonsiliasiDokumenFail = () => {
  useDocumentTitle('Rekonsiliasi Dokumen Gagal');
  const navigate = useNavigate();
  const params = useParams<{ tgl: string; id: string }>();

  const numberPattern = /\d+/;
  const rawId = params.id ?? '';
  const idMatch = rawId.match(numberPattern);
  const atmId = idMatch ? idMatch[0] : rawId;
  const date = params.tgl ?? '';
  const searchParams = new URLSearchParams(window.location.href);
  const withDatetime = searchParams.get('with-datetime') === 'true';

  const [modal, setModal] = useState<ModalState>({ show: false, body: null });
  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'datetime',
    limit: 10,
  });

  const { data: result, isFetching } = useReconFailed({
    date,
    atmId,
    withDatetime,
    page: tableConfig.page,
    limit: tableConfig.limit,
    sort: tableConfig.sort,
  });

  const documents = result.transactions;
  const meta = result.meta;

  const formatTable = (data: any[]) => {
    let newInisiasiList: any[] = [];
    if (data) {
      newInisiasiList = data.map((item) => {
        return {
          id: item.transaction_id,
          waktu: formatRequestDateV2(item.date_time),
          atm_label: item.atm_label,
          namaATM: item.atm_name,
          type: item.type,
          pesan: (
            <div>
              <Button
                style={{ padding: '2px 4px 1px 4px' }}
                title={<EyeSvg />}
                onClick={() => {
                  setModal({ show: true, body: item.notes });
                }}
              />
              <BlobProvider document={renderPDF(item.notes)}>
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
          ),
        };
      });
    }

    return newInisiasiList;
  };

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

  // Original triggered a reload on tableConfig change; the query key handles that.
  useEffect(() => {}, [tableConfig, date, atmId]);

  const columns = useMemo(
    () => [
      { name: 'Waktu', style: { width: '15%' } },
      { name: 'Terminal ID', style: { width: '15%' } },
      { name: 'Nama ATM', style: { width: '15%' } },
      { name: 'Tipe Transaksi', style: { width: '15%' } },
      { name: 'Pesan', style: { width: '15%' } },
    ],
    []
  );

  return (
    <div>
      <Modal
        show={modal.show}
        useHeader={true}
        title={<h3>Pesan</h3>}
        style={{ maxHeight: '90%', maxWidth: '100%' }}
        styleHeader={{ border: 'none', marginBottom: 0 }}
        modalClosed={() => setModal((prev) => ({ ...prev, show: false }))}
      >
        <pre>{modal.body}</pre>
      </Modal>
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
      <div className='row container-detail-rekonsiliasi'>
        <div className='col-12'>
          <div className='row' style={{ justifyContent: 'space-between' }}>
            <div>
              <h2 className='title-rekon-doc' style={{ margin: 15 }}>
                Transaksi Gagal
              </h2>
              <p style={{ marginLeft: 15 }}>
                Berikut ini adalah daftar transaksi yg gagal dilakukan
              </p>
            </div>
          </div>
          <Table
            columns={columns}
            data={formatTable(documents)}
            styleTable={{ display: 'table' }}
            tableConfig={tableConfig}
            useFooter={documents}
            onChange={onChangeTable}
            meta={meta ? (meta.total ? meta : null) : null}
          />
        </div>
      </div>
    </div>
  );
};

export default RekonsiliasiDokumenFail;
