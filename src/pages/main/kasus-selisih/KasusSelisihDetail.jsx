import React, { Component } from 'react';
import './detail-replenishment.css';
import Card from '../../../components/card/Card';
import StatusLabel from '../../../components/statuslabel/StatusLabel';
import { formatDisplayDate, formatRupiah } from '../../../helpers/functionFormat';
import { connect } from 'react-redux';
import { detailReplenishment } from '../../../redux/actions';
import Loader from '../../../components/loader/Loader';
import Alert from '../../../components/alert/Alert';
import denominasiList from '../../../assets/JsonData/denominasi-list.json';

class KasusSelisihDetail extends Component {

    state = {
        id: '',
        atm: {
            id: '',
            name: '',
            location: ''
        },
        userResponsible: {
            id: '',
            name: '-'
        },
        userChecked: {
            id: '',
            name: '-'
        },
        tglInisiasi: new Date(),
        saldoAwal: '0',
        saldoIsi: '0',
        catridges: [],
        status: '',
        catatan: '-',
        loading: false,
        total: '0',
        alert: {
            show: false,
            message: '',
            isError: false
        }
    }

    componentDidMount(){
        if(this.props.location && this.props.location.state){
            this.setState({
                id: this.props.location.state.replenishment_id,
                atm: {
                    id: this.props.location.state.atm.atm_id,
                    name: this.props.location.state.atm.name,
                    location: this.props.location.state.atm.location
                },
                userResponsible: {
                    id: this.props.location.state.atm.updated_by,
                    name: '-'
                },
                userChecked: {
                    id: '',
                    name: '-'
                },
                tglInisiasi: this.props.location.state.replenishment_datetime,
                saldoAwal: this.props.location.state.beginning_balance,
                saldoIsi: this.props.location.state.replenishment_balance,
                catridges: [],
                status: '',
                catatan: '-'
            })
        }
        this.loadDetailReplenishment(this.props.match.params.id);
    }

    loadDetailReplenishment = async (id) => {
        this.setState({loading: true});
        try{
            const response = await this.props.onGetReplenishment(id);
            // console.log(response);
            this.setState({
                id: response.data.replenishment_id,
                atm: {
                    id: response.data.atm.atm_id,
                    name: response.data.atm.name,
                    location: response.data.atm.location
                },
                userResponsible: {
                    id: response.data.atm.updated_by,
                    name: response.data.pic.name
                },
                userChecked: {
                    id: response.data.pic.created_by,
                    name: response.data.pic.name
                },
                tglInisiasi: response.data.created_at,
                saldoAwal: response.data.beginning_balance,
                saldoIsi: response.data.replenishment_balance,
                catridges: response.data.replenishment_cartridges,
                status: response.data.status,
                catatan: response.data.notes,
                loading: false
            });
        }catch(error){
            this.setState({loading: false});
        }
    }

    render() {
        return (
            <div>
                <Loader show={this.state.loading}/>
                <Alert
                    show={this.state.alert.show}
                    message={this.state.alert.message}
                    isError={this.state.alert.isError}
                    modalClosed={() => this.setState({alert: {...alert, show: false}})}
                />
                <h2 className="page-header header-detail-replenishment">Detail Replenishment</h2>
                <div className="row container-detail-replenishment">
                    <div className="col-8">
                        <Card className="card-detail-replenishment">
                            <div className="row info-detail-replenishment">
                                <div className="col-4">
                                    <label className="label-detail-replenishment">ID Replenishment</label>
                                </div>
                                <div className="col-8">
                                    <label className="value-detail-replenishment">{this.state.id}</label>
                                </div>
                            </div>
                            <div className="row info-detail-replenishment">
                                <div className="col-4">
                                    <label className="label-detail-replenishment">Tgl. Inisiasi</label>
                                </div>
                                <div className="col-8">
                                    <label className="value-detail-replenishment">{formatDisplayDate(this.state.tglInisiasi)}</label>
                                </div>
                            </div>
                            <div className="row info-detail-replenishment">
                                <div className="col-4">
                                    <label className="label-detail-replenishment">ATM</label>
                                </div>
                                <div className="col-8">
                                    <label className="value-detail-replenishment">{this.state.atm.id} - {this.state.atm.name}</label>
                                </div>
                            </div>
                            <div className="row info-detail-replenishment">
                                <div className="col-4">
                                    <label className="label-detail-replenishment">Penanggung Jawab</label>
                                </div>
                                <div className="col-8">
                                    <label className="value-detail-replenishment">{this.state.userResponsible.name}</label>
                                </div>
                            </div>
                            <div className="hr-detail-replenishment" />
                            <div className="row info-detail-replenishment">
                                <div className="col-4">
                                    <label className="label-detail-replenishment">Saldo Awal</label>
                                </div>
                                <div className="col-8">
                                    <label className="value-detail-replenishment">{formatRupiah(this.state.saldoAwal, '.')}</label>
                                </div>
                            </div>
                            <div className="row info-detail-replenishment">
                                <div className="col-4">
                                    <label className="label-detail-replenishment">Saldo Isi Ulang</label>
                                </div>
                                <div className="col-8">
                                    <label className="value-detail-replenishment">{formatRupiah(this.state.saldoIsi, '.')}</label>
                                    <label className="value-detail-replenishment a-label-detail-replenishment">Lihat Ringkasan</label>
                                </div>
                            </div>
                            <div className="hr-detail-replenishment" />
                            {this.state.catridges.map((catridge, index) => (
                                <div className="row container-detail-replenishment" key={catridge.replenishment_cartridge_id}>
                                    <div className="col-12">
                                        <Card className="card-detail-replenishment">
                                            <h4 className="header-detail-replenishment">Catridge: {index+1}</h4>
                                            <div className="row">
                                                <div className="col-6">
                                                    <div className="label-detail-replenishment">Nomor Seri</div>
                                                    <div className="value-detail-replenishment">{catridge?.serial_number}</div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="label-detail-replenishment">Denominasi</div>
                                                    {catridge?.replenishment_cartridge_details?.map(detail => {
                                                        let deno = denominasiList.find(item => item.denominator_id === detail.denominator_id);
                                                        return (
                                                            <div className="row" key={detail.replenishment_cartridge_detail_id}>
                                                                <div className="col-6">
                                                                    <label className="value-detail-replenishment">{deno? formatRupiah(deno.value, '.') : "Rp 100.000"} x</label>
                                                                </div>
                                                                <div className="col-6" style={{textAlign: 'right'}}>
                                                                    <label className="label-detail-replenishment">{detail.value} Lembar</label>
                                                                </div>
                                                            </div>
                                                        )
                                                    })}
                                                    <div className="hr-detail-replenishment" />
                                                    <div className="row">
                                                        <div className="col-4">
                                                            <label className="value-detail-replenishment">Subtotal</label>
                                                        </div>
                                                        <div className="col-8" style={{textAlign: 'right'}}>
                                                            <label className="label-detail-replenishment">{formatRupiah(catridge?.sub_total, '.')}</label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </div>
                                </div>

                            ))}
                            <div className="row container-detail-replenishment">
                                <div className="col-6">
                                    <label className="total-detail-replanishment">Total Isi Ulang</label>
                                </div>
                                <div className="col-6" style={{textAlign: 'right'}}>
                                    <label className="total-detail-replanishment">{formatRupiah(this.state.saldoIsi, '.')}</label>
                                </div>
                            </div>
                        </Card>
                    </div>
                    <div className="col-4">
                        <Card className="card-detail-replenishment">
                            <div className="info-right-detail-replenishment">
                                <div className="label-detail-replenishment">Status Rekonsiliasi</div>
                                <StatusLabel type="process" label="Diperiksa"/>
                            </div>
                            {/* <div className="info-right-detail-replenishment">
                                <div className="label-detail-replenishment">Tanggal Lapor</div>
                                <div className="value-detail-replenishment">01/02/2021, 09.30</div>
                            </div> */}
                            <div className="info-right-detail-replenishment">
                                <div className="label-detail-replenishment">Diperiksa Oleh</div>
                                <div className="value-detail-replenishment">{this.state.userChecked.name}</div>
                            </div>
                            <div className="info-right-detail-replenishment">
                                <div className="label-detail-replenishment">Catatan</div>
                                <div className="value-detail-replenishment">{this.state.catatan}</div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        )
    }
}

const mapDispatchToProps = (dispatch) => {
    return {
        onGetReplenishment: (id) => dispatch(detailReplenishment(id))
    }
}

export default connect(null, mapDispatchToProps)(KasusSelisihDetail);
