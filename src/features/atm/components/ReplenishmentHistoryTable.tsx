import { useMemo } from 'react';
import Table from '../../../components/table/Table';
import Button from '../../../components/button/Button';
import {
  formatRupiah,
  formatDisplayDate,
} from '../../../helpers/functionFormat';
import { tableFunction } from '../../../helpers/functionEJ';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

interface ReplenishmentHistoryTableProps {
  data: any[];
  meta: any;
  tableConfig: TableConfig;
  onChange: (identifier: keyof TableConfig, value: any) => void;
  onOpenDownload: () => void;
  onClickReplenishment: (item: any) => void;
}

const ReplenishmentHistoryTable = ({
  data,
  meta,
  tableConfig,
  onChange,
  onOpenDownload,
  onClickReplenishment,
}: ReplenishmentHistoryTableProps) => {
  const columns = useMemo(
    () => [
      {
        name: 'ID Replenishment',
        style: { width: 100, fontSize: '14px' },
      },
      {
        name: 'ATM',
        style: { width: 300, fontSize: '14px' },
      },
      {
        name: 'Status Rekonsiliasi',
        style: { width: 250, fontSize: '14px' },
      },
      {
        name: 'Tgl. Lapor',
        style: { width: 200, fontSize: '14px' },
      },
      {
        name: 'Saldo Awal',
        style: { width: 100, fontSize: '14px' },
      },
      {
        name: 'Saldo Isi Ulang',
        style: { width: 100, fontSize: '14px' },
      },
      {
        name: 'Saldo  EJ',
        style: { width: 100, fontSize: '14px' },
      },
      {
        name: 'Saldo Akhir',
        style: { width: 100, fontSize: '14px' },
      },
      {
        name: 'Selisih',
        style: { width: 100, fontSize: '14px' },
      },
    ],
    []
  );

  const formatTable = (rows: any[]) => {
    return rows.map((item) => {
      return {
        id: item.replenishment_id,
        idComponent: (
          <label
            className='id-replenisment-detail-atm'
            onClick={() => onClickReplenishment(item)}
          >
            {item.replenishment_id}
          </label>
        ),
        name: item.atm.name,
        status: tableFunction.checkingStatus(item.status),
        tglLapor: formatDisplayDate(item.updated_at),
        saldoAwal: formatRupiah(item.beginning_balance, '.'),
        saldoIsi: formatRupiah(item.replenishment_balance, '.'),
        saldoEJ: formatRupiah(item.ej_balance, '.'),
        saldoAkhir: formatRupiah(item.return_balance, '.'),
        selisih: (
          <div className='selisih-replenisment-detail-atm'>
            {formatRupiah(item.difference_balance, '.')}
          </div>
        ),
      };
    });
  };

  return (
    <div className='row container-detail-atm'>
      <div className='col-12'>
        <h3 className='header-detail-atm'>Riwayat Isi Ulang</h3>
        <Table
          columns={columns}
          data={formatTable(data)}
          useHeader
          useFooter
          stickyLeft={[0]}
          stickyBodyLeft={['idComponent']}
          rightHeaderComponent={
            <div className='header-table-detail-atm'>
              {/* <div className="header-dropdown-detail-atm">
                                        <Dropdown
                                            style={{width: '170px'}}
                                            value={{ value: 'all', name: '7 hari terakhir'}}
                                            options={[{ value: 'all', name: '7 hari terakhir'}]}
                                            onChange={() => {}}
                                        />
                                    </div> */}
              <Button
                className='action_unduhLaporan'
                style={{ padding: '12px 20px 12px 20px' }}
                title='Unduh Laporan'
                onClick={onOpenDownload}
              />
            </div>
          }
          tableConfig={tableConfig}
          onChange={onChange}
          meta={meta}
        />
      </div>
    </div>
  );
};

export default ReplenishmentHistoryTable;
