import Card from '../../../components/card/Card';
import Dropdown from '../../../components/dropdown/Dropdown';

interface Option {
  value: any;
  name: string;
}

interface DenominatorTypeCardProps {
  elementWidth: number;
  options: Option[];
  type1: any;
  type2: any;
  type3: any;
  type4: any;
  getValue: (value: any) => Option;
  onChangeType: (typeKey: 'type1' | 'type2' | 'type3' | 'type4', value: any) => void;
}

const DenominatorTypeCard = ({
  elementWidth,
  options,
  type1,
  type2,
  type3,
  type4,
  getValue,
  onChangeType,
}: DenominatorTypeCardProps) => {
  return (
    <>
      <label className='textinput-label'>Denominator Type</label>
      <Card style={{ padding: 10, marginTop: 10 }}>
        <div className='textinput-label textinput-label-input-user'>Type 1</div>
        <Dropdown
          containerStyle={{ width: '100%' }}
          style={{ width: elementWidth - 54 }}
          styleValue={{ padding: '8px 10px' }}
          value={getValue(type1)}
          placeholder='Pilih Denominator Type 1'
          options={options}
          onChange={(value: Option) => onChangeType('type1', value?.value)}
        />
        <div style={{ marginBottom: 15 }}></div>
        <div className='textinput-label textinput-label-input-user'>Type 2</div>
        <Dropdown
          containerStyle={{ width: '100%' }}
          style={{ width: elementWidth - 54 }}
          styleValue={{ padding: '8px 10px' }}
          value={getValue(type2)}
          placeholder='Pilih Denominator Type 2'
          options={options}
          onChange={(value: Option) => onChangeType('type2', value?.value)}
        />
        <div style={{ marginBottom: 15 }}></div>
        <div className='textinput-label textinput-label-input-user'>Type 3</div>
        <Dropdown
          containerStyle={{ width: '100%' }}
          style={{ width: elementWidth - 54 }}
          styleValue={{ padding: '8px 10px' }}
          value={getValue(type3)}
          placeholder='Pilih Denominator Type 3'
          options={options}
          onChange={(value: Option) => onChangeType('type3', value?.value)}
        />
        <div style={{ marginBottom: 15 }}></div>
        <div className='textinput-label textinput-label-input-user'>Type 4</div>
        <Dropdown
          containerStyle={{ width: '100%' }}
          style={{ width: elementWidth - 54 }}
          styleValue={{ padding: '8px 10px' }}
          placeholder='Pilih Denominator Type 4'
          value={getValue(type4)}
          options={options}
          onChange={(value: Option) => onChangeType('type4', value?.value)}
        />
      </Card>
    </>
  );
};

export default DenominatorTypeCard;
