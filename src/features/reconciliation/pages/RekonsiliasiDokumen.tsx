import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import BarChart from '../../../components/charts/BarChart';
import Dropdown from '../../../components/dropdown/Dropdown';
import { DropdownSelect as DropdownSelectRaw } from '../../../components/dropdownAutoComplete';

// The JS DropdownSelect infers several non-defaulted props as required; the original
// JSX (untyped) passed only the props below. Cast to keep that exact call shape.
const DropdownSelect = DropdownSelectRaw as any;
import Loader from '../../../components/loader/Loader';
import { dropdownFunction } from '../../../helpers/functionEJ';
import { formatRupiah } from '../../../helpers/functionFormat';
import { useAllAtmList } from '../api/useAllAtmList';
import { useReconDocByDateRange } from '../api/useReconDocByDateRange';
import '../../../pages/main/rekonsiliasi/rekonsiliasi-dokumen.css';
import { useDocumentTitle } from '../../../shared/lib/useDocumentTitle';

interface MonthOption {
  value: string;
  name: string;
}

const separateDaysByInterval = (maxDays: number) => {
  const numRows = maxDays > 30 ? 7 : 6;
  const numCols = 5;
  const twoDimArray: number[][] = [];

  for (let i = 0; i < numRows; i++) {
    const row: number[] = [];
    for (let j = 0; j < numCols; j++) {
      const value = i * numCols + j + 1;
      if (value <= maxDays) {
        row.push(value);
      }
    }
    twoDimArray.push(row);
  }

  return twoDimArray;
};

const RekonsiliasiDokumen = () => {
  useDocumentTitle('Rekonsiliasi Dokumen');
  const navigate = useNavigate();
  const profile = useSelector((state: any) => state.auth.profile);
  const { data: atmData } = useAllAtmList();
  const reconDocByDateRange = useReconDocByDateRange();

  const [month, setMonth] = useState<MonthOption>(
    dropdownFunction.getCurrentMonth(dropdownFunction.listMonth())
  );
  const [year, setYear] = useState<MonthOption>(
    dropdownFunction.getCurrentYear()
  );
  const [totalAmount, setTotalAmount] = useState('Rp 0');
  const [totalMissMatch, setTotalMissMatch] = useState(0);
  const [missmatchData, setMissmatchData] = useState<any[]>([]);
  const [atmLabel, setAtmLabel] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadDocuments = async (
    loadMonth: string,
    loadYear: string,
    loadAtmLabel: string
  ) => {
    const maxDays = new Date(
      parseInt(loadYear),
      parseInt(loadMonth),
      0
    ).getDate();
    const separateDay = separateDaysByInterval(maxDays);
    let amountSum = 0;
    let missMatchSum = 0;
    let missmatch: any[] = [];
    for (let i = 0; i < separateDay.length; i++) {
      setLoading(true);
      const start_date = `${loadYear}-${loadMonth}-${separateDay[i][0]
        .toString()
        .padStart(2, '0')}`;
      const end_date = `${loadYear}-${loadMonth}-${separateDay[i][
        separateDay[i].length - 1
      ]
        .toString()
        .padStart(2, '0')}`;
      try {
        const branchId = profile?.branchId;

        const data = await reconDocByDateRange.mutateAsync({
          startDate: start_date,
          endDate: end_date,
          branchId,
          atmLabel: loadAtmLabel,
        });
        amountSum += data?.amount;
        missMatchSum += data?.total;
        for (let j = 0; j < data?.mismatch_datas?.length; j++) {
          const item = data.mismatch_datas[j];
          missmatch = [
            ...missmatch,
            {
              label:
                item.day.toString().length > 1
                  ? item.day.toString()
                  : '0' + item.day,
              value: item.value,
            },
          ];
        }
        setLoading(false);
        setTotalAmount(formatRupiah(amountSum, '.'));
        setTotalMissMatch(missMatchSum);
        setMissmatchData(missmatch);
      } catch (error) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (atmLabel) {
      loadDocuments(month.value, year.value, atmLabel);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month.value, year.value, atmLabel]);

  const atmList = atmData?.map(({ id, account_no, atm_label, name }) => ({
    id,
    account_no,
    value: atm_label,
    name: `${atm_label} - ${name.trim()}`,
  }));

  return (
    <div style={{ marginBottom: 80 }}>
      <Loader show={loading} />
      <h2 className='page-header header-detail-rekonsiliasi'>
        Rekonsiliasi Dokumen
      </h2>
      <div className='row'>
        <div className='col-12' style={{ display: 'flex' }}>
          <div style={{ marginRight: 20 }}>
            <div
              className='label-detail-rekonsiliasi'
              style={{ marginBottom: 5 }}
            >
              Bulan
            </div>
            <Dropdown
              style={{ width: '200px' }}
              styleValue={{ paddingTop: 8, paddingBottom: 8 }}
              value={month}
              options={dropdownFunction.listMonth()}
              onChange={(item: MonthOption) => setMonth(item)}
            />
          </div>
          <div style={{ marginRight: 5 }}>
            <div
              className='label-detail-rekonsiliasi'
              style={{ marginBottom: 5 }}
            >
              Tahun
            </div>
            <Dropdown
              style={{ width: '200px' }}
              styleValue={{ paddingTop: 8, paddingBottom: 8 }}
              value={year}
              options={dropdownFunction.listYear()}
              onChange={(item: MonthOption) => setYear(item)}
            />
          </div>

          <div
            className='col-3 col-md-12 col-sm-12'
            style={{ marginRight: 20 }}
          >
            <div
              className='label-detail-rekonsiliasi'
              style={{ marginBottom: 5 }}
            >
              ATM
            </div>
            <DropdownSelect
              options={atmList}
              isOptionEqualToValue={(option: any, value: any) =>
                option.value === value.value
              }
              placeholder='Pilih ATM'
              noOptionsText='ATM tidak ditemukan'
              onChange={(_e: any, v: any) => setAtmLabel(v?.value)}
            />
          </div>
        </div>
      </div>
      <div className='row' style={{ marginTop: '20px' }}>
        <div className='col-12' style={{ display: 'flex' }}>
          <div style={{ marginRight: 20 }}>
            <div className='card-info-rekon-doc'>
              <div className='title-info-rekon-doc'>Total Missmatch</div>
              <div className='value-info-rekon-doc'>{totalMissMatch}</div>
            </div>
          </div>
          <div style={{ marginRight: 20 }}>
            <div className='card-info-rekon-doc'>
              <div className='title-info-rekon-doc'>Amount Missmatch</div>
              <div
                className='amount-info-rekon-doc'
                style={{
                  fontSize:
                    totalAmount.length > 10
                      ? ((242 / totalAmount.length) * 1.4).toString() + 'px'
                      : '25px',
                }}
              >
                {totalAmount}
              </div>
            </div>
          </div>
        </div>
        <div className='col-12'>
          <BarChart
            data={missmatchData}
            title='Data Missmatch per hari'
            color='#667AB3'
            labelX='Missmatch'
            tooltipLabel={(label: any) =>
              `${label ?? '-'} ${month?.name || '-'} ${year?.name ?? '-'}`
            }
            onClick={(_evt: any, elm: any) => {
              navigate(
                `/rekonsiliasi-dokumen/${year.value}-${month.value}-${missmatchData[elm[0].index].label}`,
                {
                  state: {
                    date: `${year.value}-${month.value}-${missmatchData[elm[0].index].label}`,
                    atmLabel: atmLabel,
                  },
                }
              );
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default RekonsiliasiDokumen;
