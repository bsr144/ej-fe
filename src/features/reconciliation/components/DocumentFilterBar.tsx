import Dropdown from '../../../components/dropdown/Dropdown';

interface SourceOption {
  value: string;
  name: string;
}

interface DocumentFilterBarProps {
  sourceType: SourceOption;
  sourceType2: SourceOption;
  sourceList: SourceOption[];
  sourceList2: SourceOption[];
  onChangeSourceType: (item: SourceOption) => void;
  onChangeSourceType2: (item: SourceOption) => void;
}

const DocumentFilterBar = ({
  sourceType,
  sourceType2,
  sourceList,
  sourceList2,
  onChangeSourceType,
  onChangeSourceType2,
}: DocumentFilterBarProps) => {
  return (
    <div className='col-12' style={{ display: 'flex' }}>
      <div style={{ marginRight: 20 }}>
        <div className='label-detail-rekonsiliasi' style={{ marginBottom: 5 }}>
          Dokumen Utama
        </div>
        <Dropdown
          style={{ width: '200px' }}
          styleValue={{ paddingTop: 8, paddingBottom: 8 }}
          value={sourceType}
          options={sourceList}
          onChange={onChangeSourceType}
        />
      </div>
      <div style={{ marginRight: 20 }}>
        <div className='label-detail-rekonsiliasi' style={{ marginBottom: 5 }}>
          Dokumen Pendamping
        </div>
        <Dropdown
          style={{ width: '200px' }}
          styleValue={{ paddingTop: 8, paddingBottom: 8 }}
          value={sourceType2}
          options={sourceList2}
          onChange={onChangeSourceType2}
        />
      </div>
    </div>
  );
};

export default DocumentFilterBar;
