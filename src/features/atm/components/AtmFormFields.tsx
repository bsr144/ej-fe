import { RefObject } from 'react';
import Card from '../../../components/card/Card';
import TextInput from '../../../components/textInput/TextInput';
import Dropdown from '../../../components/dropdown/Dropdown';
import Button from '../../../components/button/Button';
import DenominatorTypeCard from './DenominatorTypeCard';

interface Option {
  value: any;
  name: string;
}

interface AtmFormFieldsProps {
  textInputRef: RefObject<HTMLDivElement>;
  isEdit: boolean;
  elementWidth: number;
  name: string;
  branch: any;
  branchData: Option[] | undefined;
  location: string;
  label: string;
  type1: any;
  type2: any;
  type3: any;
  type4: any;
  denominatorOptions: Option[];
  getValue: (value: any) => Option;
  norek: string;
  merk: string;
  atmKey: string;
  description: string;
  submitDisabled: boolean;
  onChangeName: (value: string) => void;
  onChangeBranch: (value: any) => void;
  onChangeLocation: (value: string) => void;
  onChangeLabel: (value: string) => void;
  onChangeType: (typeKey: 'type1' | 'type2' | 'type3' | 'type4', value: any) => void;
  onChangeNorek: (value: string) => void;
  onChangeMerk: (value: string) => void;
  onChangeKey: (value: string) => void;
  onChangeDescription: (value: string) => void;
  onSubmit: () => void;
}

const AtmFormFields = ({
  textInputRef,
  isEdit,
  elementWidth,
  name,
  branch,
  branchData,
  location,
  label,
  type1,
  type2,
  type3,
  type4,
  denominatorOptions,
  getValue,
  norek,
  merk,
  atmKey,
  description,
  submitDisabled,
  onChangeName,
  onChangeBranch,
  onChangeLocation,
  onChangeLabel,
  onChangeType,
  onChangeNorek,
  onChangeMerk,
  onChangeKey,
  onChangeDescription,
  onSubmit,
}: AtmFormFieldsProps) => {
  return (
    <div className='col-8'>
      <h4 className='title-input-atm'>{isEdit ? 'Edit ATM' : 'Tambah ATM'}</h4>
      <Card>
        <div className='col-12' ref={textInputRef}>
          <TextInput
            className='input_namaAtm'
            label='Nama ATM'
            placeholder='Nama ATM'
            value={name}
            onChange={(e: any) => onChangeName(e.target.value)}
            style={{
              fontSize: '16px',
              paddingTop: '2px',
              paddingBottom: '2px',
            }}
          />
          <div style={{ marginBottom: 20 }}></div>
          <label className='textinput-label'>Cabang</label>
          <div style={{ marginTop: '5px' }}>
            <Dropdown
              placeholder='Pilih Cabang'
              className='input_peran'
              style={{ width: elementWidth - 30 }}
              containerStyle={{ width: '100%' }}
              styleValue={{ padding: '8px 10px' }}
              value={branch}
              options={branchData}
              onChange={(value: any) => onChangeBranch(value)}
            />
          </div>
          <div style={{ marginBottom: 20 }}></div>
          <TextInput
            className='input_lokasi'
            label='Lokasi'
            placeholder='Lokasi'
            value={location}
            onChange={(e: any) => onChangeLocation(e.target.value)}
            style={{
              fontSize: '16px',
              paddingTop: '2px',
              paddingBottom: '2px',
            }}
          />
          <div style={{ marginBottom: 20 }}></div>
          <TextInput
            className='input_labelAtm'
            label='Terminal ID'
            placeholder='Terminal ID'
            value={label}
            onChange={(e: any) => onChangeLabel(e.target.value)}
            style={{
              fontSize: '16px',
              paddingTop: '2px',
              paddingBottom: '2px',
            }}
          />
          <div style={{ marginBottom: 20 }}></div>
          {/*<TextInput*/}
          {/*  className='input_merkAtm'*/}
          {/*  label='Merek ATM'*/}
          {/*  placeholder='Merek ATM'*/}
          {/*  value={this.state.merk}*/}
          {/*  onChange={(e) => this.setState({ merk: e.target.value })}*/}
          {/*  style={{*/}
          {/*    fontSize: '16px',*/}
          {/*    paddingTop: '2px',*/}
          {/*    paddingBottom: '2px',*/}
          {/*  }}*/}
          {/*/>*/}
          <div style={{ marginBottom: 20 }}></div>
          <DenominatorTypeCard
            elementWidth={elementWidth}
            options={denominatorOptions}
            type1={type1}
            type2={type2}
            type3={type3}
            type4={type4}
            getValue={getValue}
            onChangeType={onChangeType}
          />
          <div style={{ marginBottom: 20 }}></div>
          <TextInput
            className='input_norek'
            label='Nomor Rekening'
            placeholder='Nomor Rekening'
            value={norek}
            onChange={(e: any) => onChangeNorek(e.target.value)}
            style={{
              fontSize: '16px',
              paddingTop: '2px',
              paddingBottom: '2px',
            }}
          />
          <div style={{ marginBottom: 20 }}></div>
          <label className='textinput-label'>Merek ATM</label>
          <div style={{ marginTop: '10px', display: 'flex' }}>
            <div className='col-6'>
              <input
                type='radio'
                name='merk'
                value='ncr'
                checked={merk === 'ncr'}
                onChange={() => onChangeMerk('ncr')}
              />
              <label style={{ marginLeft: '10px' }} htmlFor='ncr'>
                NCR
              </label>
            </div>
            <div className='col-6'>
              <input
                type='radio'
                name='merk'
                value='hitachi'
                checked={merk === 'hitachi'}
                onChange={() => onChangeMerk('hitachi')}
              />
              <label style={{ marginLeft: '10px' }} htmlFor='hitachi'>
                Hitachi
              </label>
            </div>
            <div className='col-6'>
              <input
                type='radio'
                name='merk'
                value='hyosung'
                checked={merk === 'hyosung'}
                onChange={() => onChangeMerk('hyosung')}
              />
              <label style={{ marginLeft: '10px' }} htmlFor='hyosung'>
                Hyosung
              </label>
            </div>
          </div>
          {merk === 'hitachi' && <div style={{ marginBottom: 20 }}></div>}
          {merk === 'hitachi' && (
            <TextInput
              className='input_keyAtm'
              label='IP Address ATM'
              placeholder='IP Address ATM'
              value={atmKey}
              onChange={(e: any) => onChangeKey(e.target.value)}
              style={{
                fontSize: '16px',
                paddingTop: '2px',
                paddingBottom: '2px',
              }}
            />
          )}
          <div style={{ marginBottom: 20 }}></div>
          <TextInput
            className='input_deskripsi'
            label='Deskripsi'
            placeholder='Deskripsi'
            type='textarea'
            value={description}
            onChange={(e: any) => onChangeDescription(e.target.value)}
            style={{
              fontSize: '16px',
              paddingTop: '2px',
              paddingBottom: '2px',
            }}
          />
          <div style={{ marginBottom: 20 }}></div>
          <div style={{ borderBottom: '1px solid #E4E7EB' }} />
          <div className='col-12 btn-container-input-atm'>
            <Button
              disabled={submitDisabled}
              className='btn_tambahkan'
              title={isEdit ? 'Simpan Perubahan' : 'Tambahkan'}
              onClick={onSubmit}
            />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AtmFormFields;
