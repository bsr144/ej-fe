import Card from '../../../components/card/Card';

interface AtmInfoCardProps {
  atmId: string | null;
  atmName: string | null;
}

const AtmInfoCard = ({ atmId, atmName }: AtmInfoCardProps) => {
  return (
    <div className='col-8 col-sm-12'>
      <Card className='card-detail-rekonsiliasi'>
        <div className='row info-detail-rekonsiliasi'>
          <div className='col-4 col-md-12 col-sm-12'>
            <label className='label-detail-rekonsiliasi'>ATM</label>
          </div>
          <div className='col-8 col-md-12 col-sm-12'>
            <label className='value-detail-rekonsiliasi'>{`${atmId} - ${atmName}`}</label>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AtmInfoCard;
