import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import Table from '../../../components/table/Table';
// import kasusSelisih from '../../../assets/JsonData/kasus-selisih.json';
import Button from '../../../components/button/Button';
import StatusLabel from '../../../components/statuslabel/StatusLabel';
import { getListSelisih } from '../../../redux/actions';
import Dropdown from '../../../components/dropdown/Dropdown';
import { tableFunction } from '../../../helpers/functionEJ';

class KasusSelisihDashboard extends Component {

    _isMounted;

    state = {
        month: { value: '', name: 'Semua'},
        year: { value: '', name: 'Semua'},
        tableConfig: {
            search: '',
            page: 1,
            sort: 'name',
            limit: 10
        },
        alert: {
            show: false,
            message: '',
            isError: false
        }
    }

    componentDidMount(){
        let date = new Date();
        this.setState({
            month: this.props.listMonth()[date.getMonth() + 1],
            year: {
                value: date.getFullYear().toString(),
                name: date.getFullYear().toString()
            }
        })
    }

    componentDidUpdate(prevProps, prevState){
        if (prevState.tableConfig !== this.state.tableConfig
            || prevState.month.value !== this.state.month.value
            || prevState.year.value !== this.state.year.value
        ) {
            this.loadSelisihList(
                this.state.tableConfig.page,
                this.state.tableConfig.limit,
                this.state.tableConfig.search,
                this.state.tableConfig.sort
            )
        }
    }

    loadSelisihList = async (page, limit, search, sort) => {
        this.props.onLoading(true);
        try{
            await this.props.onGetListSelisih(page, limit, search, sort, null);
            this.props.onLoading(false);
        }catch(error){
            this.props.onLoading(false);
            this.setState({
                alert: {
                    ...alert,
                    show: true,
                    message: error.message,
                    isError: true
                }
            })
        }
    }

    formatTable = (data) => {
        const newKasusSelisihList = data.map(item => {
            return {
                id: item.id,
                idComponent: (
                    <Link to={`/rekonsiliasi/${item.id}`} style={{textAlign: 'left'}}>
                        <div style={{color: '#4991F2'}}>
                            {item.id}
                        </div>
                    </Link>
                ),
                atm: item.atm,
                status: tableFunction.checkingStatus(item.status),
                tgl: item.tgl,
                saldoAwal: item.saldoAwal,
                saldoIsi: item.saldoIsi,
                saldoEJ: item.saldoEJ,
                saldoAkhir: item.saldoAkhir,
                selisih: (
                    <div style={{color: 'red'}}>
                        {item.selisih}
                    </div>
                ),
                aksi: (
                    <div>
                        <Button className="btn-default" title="+ Catatan" />
                    </div>
                )
            }
        })

        return newKasusSelisihList;
    }

    onChangeTable = (identifier, value) => {
        this.setState(prevState => {
            let page = identifier === 'page'? value : prevState.tableConfig.page;
            page = identifier === 'search'? 1 : page;
            return {
                ...prevState,
                tableConfig: {
                    ...prevState.tableConfig,
                    [identifier]: value,
                    page: page
                }
            }
        })
    }

    render(){
        const columns = [{
            name: "ID Replenishment",
            style: { width: 100 }
        }, {
            name: "ATM",
            style: { width: 100 }
        }, {
            name: "Status Rekonsiliasi",
            style: { width: 200 }
        }, {
            name: "Tgl. Lapor",
            style: { width: 150 }
        }, {
            name: "Saldo Awal",
            style: { width: 100 }
        }, {
            name: "Saldo Isi Ulang",
            style: { width: 100 }
        }, {
            name: "Saldo EJ",
            style: { width: 100 }
        }, {
            name: "Saldo Akhir Cek Fisik",
            style: { width: 100 }
        }, {
            name: "Selisih",
            style: { width: 100 }
        }, {
            name: "Aksi",
            style: { width: 100, textAlign: 'center' }
        }]

        return (
            <div className="row">
                    <div className="col-12">
                    <h3 className="title-dashboard">Kasus Selisih</h3>
                    <Table
                        columns={columns}
                        data={this.formatTable(this.props.selisihData.data)}
                        useHeader={true}
                        useFooter={true}
                        stickyLeft={[0]}
                        stickyBodyLeft={['idComponent']}
                        stickyRight={[9]}
                        stickyBodyRight={['aksi']}
                        rightHeaderComponent={(
                            <div style={{display: 'flex'}}>
                                <div style={{marginRight: '10px'}}>
                                    <Dropdown
                                        style={{width: '140px'}}
                                        value={this.state.month}
                                        options={this.props.listMonth()}
                                        onChange={(month) => this.setState({month: month})}
                                    />
                                </div>
                                <div>
                                    <Dropdown
                                        style={{width: '100px'}}
                                        value={this.state.year}
                                        options={this.props.listYear()}
                                        onChange={(year) => this.setState({year: year})}
                                    />
                                </div>
                            </div>
                        )}
                        tableConfig={this.state.tableConfig}
                        onChange={this.onChangeTable}
                        meta={this.props.selisihData.meta}
                    />
                </div>
            </div>
        )
    }
}

const mapStateToProps = (state) => {
    return {
        selisihData: state.replenish.selisih
    }
}

const mapDispatchToProps = (dispatch) => {
    return {
        onGetListSelisih: (page, limit, keyword, sort, atmId) => dispatch(getListSelisih(page, limit, keyword, sort, atmId))
    }
}

export default connect(mapStateToProps, mapDispatchToProps)(KasusSelisihDashboard);
