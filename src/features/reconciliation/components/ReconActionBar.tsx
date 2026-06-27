import Dropdown from '../../../components/dropdown/Dropdown';

interface SortFilterOption {
  value: string;
  name: string;
}

interface ReconActionBarProps {
  filterBy: SortFilterOption;
  filterList: SortFilterOption[];
  sortBy: SortFilterOption;
  sortList: SortFilterOption[];
  onChangeFilterBy: (item: SortFilterOption) => void;
  onChangeSortBy: (item: SortFilterOption) => void;
}

const ReconActionBar = ({
  filterBy,
  filterList,
  sortBy,
  sortList,
  onChangeFilterBy,
  onChangeSortBy,
}: ReconActionBarProps) => {
  return (
    <div className='row action-table'>
      <div className='row'>
        <p>Filter by :</p>
        <Dropdown
          style={{ width: '200px' }}
          styleValue={{ paddingTop: 8, paddingBottom: 8 }}
          value={filterBy}
          options={filterList}
          onChange={onChangeFilterBy}
        />
      </div>

      <div className='row'>
        <p>Sort by :</p>
        <Dropdown
          style={{ width: '200px' }}
          styleValue={{ paddingTop: 8, paddingBottom: 8 }}
          value={sortBy}
          options={sortList}
          onChange={onChangeSortBy}
        />
      </div>
    </div>
  );
};

export default ReconActionBar;
