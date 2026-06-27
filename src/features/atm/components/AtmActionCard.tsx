import Card from '../../../components/card/Card';
import Button from '../../../components/button/Button';

interface AtmActionCardProps {
  roleId: number;
  lastIsiUlang: string;
  onInisiasi: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const AtmActionCard = ({
  roleId,
  lastIsiUlang,
  onInisiasi,
  onEdit,
  onDelete,
}: AtmActionCardProps) => {
  return (
    <div className='col-4'>
      <Card className='card-detail-atm'>
        <div className='label-detail-atm'>Terakhir diisi ulang</div>
        <div className='value-detail-atm'>{lastIsiUlang}</div>
      </Card>
      {roleId === 2 && (
        <Button
          style={{
            width: '100%',
            marginTop: 20,
            padding: '12px 20px 12px 20px',
          }}
          title='Inisiasi Isi Ulang'
          onClick={onInisiasi}
        />
      )}
      {roleId === 3 && (
        <div className='row'>
          <div className='col-6 col-xs-12'>
            <Button
              className='btn-default btn-detail-update'
              title='Edit'
              onClick={onEdit}
            />
          </div>
          <div className='col-6 col-xs-12'>
            <Button
              className='btn-default btn-detail-update'
              title='Hapus'
              onClick={onDelete}
            />
          </div>
          {/* {!this.state.atmKey && <div className="col-12">
                                <Button
                                    className="btn-detail-update"
                                    title="Generate Key"
                                    onClick={this.onGenerateATMKey}
                                />
                            </div>} */}
        </div>
      )}
    </div>
  );
};

export default AtmActionCard;
