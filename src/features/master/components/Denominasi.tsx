import { useEffect, useState } from 'react';
import Table from '../../../components/table/Table';
import { formatRupiah } from '../../../helpers/functionFormat';
import Loader from '../../../components/loader/Loader';
import { useDenominatorList, DenominatorItem } from '../api/useDenominators';

interface TableConfig {
  search: string;
  page: number;
  sort: string;
  limit: number;
}

interface Meta {
  pagination: number;
  total: number;
  limit: number;
  page: number;
}

interface AlertState {
  show: boolean;
  message: string;
  isError: boolean;
}

const Denominasi = () => {
  const denominatorList = useDenominatorList();

  const [denominasiList, setDenominasiList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableConfig, setTableConfig] = useState<TableConfig>({
    search: '',
    page: 1,
    sort: 'value',
    limit: 10,
  });
  const [meta, setMeta] = useState<Meta>({
    pagination: Math.ceil(denominatorList.data.length / 10),
    total: denominatorList.data.length,
    limit: 10,
    page: 1,
  });
  const [, setAlert] = useState<AlertState>({
    show: false,
    message: '',
    isError: false,
  });

  useEffect(() => {
    if (denominatorList.isError) {
      setLoading(false);
      setAlert({
        show: true,
        message:
          (denominatorList.error as Error)?.message ?? 'Internal Server Error',
        isError: true,
      });
    }
  }, [denominatorList.isError, denominatorList.error]);

  // mirror loadDenominasiList: client-side filter/sort/paginate over the list
  useEffect(() => {
    if (!denominatorList.isSuccess) {
      return;
    }
    const { page, search, limit, sort } = tableConfig;
    function compare(a: DenominatorItem, b: DenominatorItem) {
      if (sort[0] === '-') {
        if ((a as any)[sort] < (b as any)[sort]) {
          return 1;
        }
        if ((a as any)[sort] > (b as any)[sort]) {
          return -1;
        }
        return 0;
      } else {
        if ((a as any)[sort] < (b as any)[sort]) {
          return -1;
        }
        if ((a as any)[sort] > (b as any)[sort]) {
          return 1;
        }
        return 0;
      }
    }
    let dataResult = denominatorList.data.filter(
      (item) =>
        item.value.toString().includes(search) ||
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        formatRupiah(item.value, '.').toLowerCase().includes(search.toLowerCase())
    );
    dataResult.sort(compare);

    let newDenominasiList = dataResult
      .slice((page - 1) * limit, limit * page)
      .map((item) => {
        return {
          id: item.denominator_id,
          nilai: formatRupiah(item.value, '.'),
          keterangan: item.description,
          aksi: <div />,
        };
      });

    setDenominasiList(newDenominasiList);
    setMeta({
      pagination: Math.ceil(dataResult.length / limit),
      total: dataResult.length,
      limit: limit,
      page: page,
    });
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [denominatorList.isSuccess, denominatorList.data, tableConfig]);

  const onChangeTable = (identifier: keyof TableConfig, value: any) => {
    setTableConfig((prevState) => {
      let page = identifier === 'page' ? value : prevState.page;
      page = identifier === 'search' || identifier === 'limit' ? 1 : page;
      return { ...prevState, [identifier]: value, page: page };
    });
  };

  const columns = [
    {
      name: 'Nilai',
      style: { width: 450 },
    },
    {
      name: 'Keterangan',
      style: { width: 600 },
    },
    {
      name: ' ',
      style: { width: 100 },
    },
  ];

  return (
    <div className='col-12'>
      <Loader show={loading} />
      <div className='row'>
        <div className='col-12'>
          <Table
            columns={columns}
            data={denominasiList}
            useHeader
            useFooter
            tableConfig={tableConfig}
            onChange={onChangeTable}
            meta={meta}
          />
        </div>
      </div>
    </div>
  );
};

export default Denominasi;
