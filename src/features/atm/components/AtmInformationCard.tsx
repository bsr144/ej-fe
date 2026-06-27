import Card from '../../../components/card/Card';
import { formatRupiah } from '../../../helpers/functionFormat';

interface AtmInformationCardProps {
  id: string;
  atmKey: string;
  label: string;
  name: string;
  branchName?: string;
  location: string;
  merk: string;
  type1: any;
  type2: any;
  type3: any;
  type4: any;
  norek: string;
  description: string;
  saldoAktif: string;
}

const AtmInformationCard = ({
  id,
  atmKey,
  label,
  name,
  branchName,
  location,
  merk,
  type1,
  type2,
  type3,
  type4,
  norek,
  description,
  saldoAktif,
}: AtmInformationCardProps) => {
  return (
    <div className='col-8'>
      <Card className='card-detail-atm'>
        <h4 className='header-detail-atm'>Informasi ATM</h4>
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>Terminal ID</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{id}</label>
          </div>
        </div>
        {atmKey && (
          <div className='row info-detail-atm'>
            <div className='col-4'>
              <label className='label-detail-atm'>IP Address ATM</label>
            </div>
            <div className='col-8'>
              <label className='value-detail-atm'>{atmKey}</label>
            </div>
          </div>
        )}
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>ATM Label</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{label}</label>
          </div>
        </div>
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>Nama ATM</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{name}</label>
          </div>
        </div>
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>Cabang</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{branchName}</label>
          </div>
        </div>
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>Lokasi</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{location}</label>
          </div>
        </div>
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>Merek ATM</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{merk}</label>
          </div>
        </div>
        {/*{this.props.profile.roleId === 3 && (*/}
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>Denominator Type</label>
          </div>
          <div className='col-8'>
            <div style={{ marginBottom: 10 }}>
              <label className='label-detail-atm'>Type 1</label>
              <p style={{ marginTop: 5 }}>
                <label className='value-detail-atm'>
                  {type1 ? formatRupiah(type1, '.', '') : '-'}
                </label>
              </p>
            </div>
            <div style={{ marginBottom: 10 }}>
              <label className='label-detail-atm'>Type 2</label>
              <p style={{ marginTop: 5 }}>
                <label className='value-detail-atm'>
                  {type2 ? formatRupiah(type2, '.', '') : '-'}
                </label>
              </p>
            </div>
            <div style={{ marginBottom: 10 }}>
              <label className='label-detail-atm'>Type 3</label>
              <p style={{ marginTop: 5 }}>
                <label className='value-detail-atm'>
                  {type3 ? formatRupiah(type3, '.', '') : '-'}
                </label>
              </p>
            </div>
            <div style={{ marginBottom: 10 }}>
              <label className='label-detail-atm'>Type 4</label>
              <p style={{ marginTop: 5 }}>
                <label className='value-detail-atm'>
                  {type4 ? formatRupiah(type4, '.', '') : '-'}
                </label>
              </p>
            </div>
          </div>
        </div>
        {/*)}*/}
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>No. Rekening</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{norek}</label>
          </div>
        </div>
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>Deskripsi</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{description}</label>
          </div>
        </div>
        <div className='row info-detail-atm'>
          <div className='col-4'>
            <label className='label-detail-atm'>Saldo Aktif</label>
          </div>
          <div className='col-8'>
            <label className='value-detail-atm'>{saldoAktif}</label>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AtmInformationCard;
