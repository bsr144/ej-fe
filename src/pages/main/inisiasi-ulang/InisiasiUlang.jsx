import React, { Component } from 'react';

import { Link } from 'react-router-dom';
import StatusCard from '../../../components/statuscard/StatusCard';
import Table from '../../../components/table/Table';
import inisiasiList from '../../../assets/JsonData/inisialisasi-list.json';

class InisiasiUlang extends Component {

    state = {
        inisiasiList: []
    }


    componentDidMount(){

        const newInisiasiList = inisiasiList.map(item => {
            return {
                id: item.id,
                idComponent: (
                    <Link to="/rekonsiliasi">
                        <div style={{color: '#4991F2'}}>
                            {item.id}
                        </div>
                    </Link>
                ),
                name: item.name,
                tglInisialisasi: item.tglInisialisasi,
                saldoAwal: item.saldoAwal,
                saldoIsi: item.saldoIsi,
                status: item.status,
                viewDetail: "/atm/" + item.id
            }
        })
        this.setState({inisiasiList: newInisiasiList});
    }

    render(){

        const columns = [{
            name: "ID Replenishment",
            style: { width: 100 }
        }, {
            name: "ATM",
            style: { width: 100 }
        }, {
            name: "Tgl. Inisiasi",
            style: { width: 200 }
        }, {
            name: "Saldo Awal",
            style: { width: 150 }
        }, {
            name: "Saldo Isi Ulang",
            style: { width: 100, textAlign: 'center' }
        }, {
            name: "Status Inisiasi",
            style: { width: 100, textAlign: 'center' }
        }, {
            name: "Aksi",
            style: { width: 100, textAlign: 'center' }
        }]

        return (
            <div>
                <h2 className="page-header">Dashboard</h2>
                <div className="row">
                    <div className="col-3">
                        <Link to="/atm">
                            <StatusCard
                                title="Total ATM"
                                count="10"
                                active={false}
                            />
                        </Link>
                    </div>
                    <div className="col-3">
                        <Link to="/inisiasi-ulang">
                            <StatusCard
                                title="Inisiasi Isi Ulang"
                                count="3"
                                active={true}
                            />
                        </Link>
                    </div>
                    <div className="col-3">
                        <Link to="/rekonsiliasi">
                            <StatusCard
                                title="Rekonsiliasi"
                                count="24"
                                active={false}
                            />
                        </Link>
                    </div>
                    <div className="col-3">
                        <Link to="/kasus-selisih">
                            <StatusCard
                                title="Kasus Selisih"
                                count="2"
                                active={false}
                            />
                        </Link>
                    </div>
                </div>
                <div className="row">
                    <div className="col-12">
                        <h3>Inisiasi Isi Ulang</h3>
                        <Table
                            columns={columns}
                            data={this.state.inisiasiList}
                            useHeader={true}
                            useFooter={true}
                        />
                    </div>
                </div>
            </div>
        )
    }
}

export default InisiasiUlang;
