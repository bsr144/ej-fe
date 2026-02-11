import React, { Component } from 'react';

import { Link } from 'react-router-dom';
import StatusCard from '../../../components/statuscard/StatusCard';
import Table from '../../../components/table/Table';

class KasusSelisih extends Component {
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
            style: { width: 100, textAlign: 'center' }
        }, {
            name: "Saldo Isi Ulang",
            style: { width: 100, textAlign: 'center' }
        }, {
            name: "Saldo EJ",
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
                                active={false}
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
                                active={true}
                            />
                        </Link>
                    </div>
                </div>
                <div className="row">
                    <div className="col-12">
                        <h3>Kasus Selisih</h3>
                        <Table
                            columns={columns}
                            data={[]}
                            useHeader={true}
                            useFooter={true}
                        />
                    </div>
                </div>
            </div>
        )
    }
}

export default KasusSelisih;
