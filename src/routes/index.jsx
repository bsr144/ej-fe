import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import Layout from '../layout/Layout';
import Loader from '../components/loader/Loader';
import Page404 from '../shared/components/Page404/Page404';
const Login = lazy(() => import('../features/auth/pages/Login'));
const Confirmation = lazy(() => import('../features/auth/pages/Confirmation'));
const ForgotPassword = lazy(() =>
  import('../features/auth/pages/ForgotPassword')
);
const NewPassword = lazy(() => import('../features/auth/pages/NewPassword'));
const SentEmail = lazy(() => import('../features/auth/pages/SentEmail'));
const Logout = lazy(() => import('../features/auth/pages/Logout'));
const Dashboard = lazy(() => import('../features/dashboard/pages/Dashboard'));
const Konfigurasi = lazy(() =>
  import('../features/konfigurasi/pages/Konfigurasi')
);
const Master = lazy(() => import('../features/master/pages/Master'));
const DetailATM = lazy(() => import('../features/atm/pages/DetailATM'));
const DetailRekonsiliasi = lazy(() =>
  import('../features/reconciliation/pages/DetailRekonsiliasi')
);
const DetailReplenishment = lazy(() =>
  import('../features/replenishment/pages/DetailReplenishment')
);
const FormInisiasiUlang = lazy(() =>
  import('../features/replenishment/pages/FormInisiasiUlang')
);
const LaporanInisiasiUlang = lazy(() =>
  import('../features/replenishment/pages/LaporanInisiasiUlang')
);
const InputATM = lazy(() => import('../features/atm/pages/InputATM'));
const InformasiAkun = lazy(() =>
  import('../features/konfigurasi/pages/InformasiAkun')
);
const InputUser = lazy(() => import('../features/master/pages/InputUser'));
const AddNotesReplenisment = lazy(() =>
  import('../features/replenishment/pages/AddNotesReplenisment')
);
const DokumenRekonsiliasi = lazy(() =>
  import('../features/reconciliation/pages/DokumenRekonsiliasi')
);
const DetailFileRekon = lazy(() =>
  import('../features/reconciliation/pages/DetailFileRekon')
);
const UnggahStatement = lazy(() =>
  import('../features/logej/pages/UnggahStatement')
);
const RekonsiliasiDokumen = lazy(() =>
  import('../features/reconciliation/pages/RekonsiliasiDokumen')
);
const RekonsiliasiDokumenTgl = lazy(() =>
  import('../features/reconciliation/pages/RekonsiliasiDokumenTgl')
);
const RekonsiliasiDokumenATM = lazy(() =>
  import('../features/reconciliation/pages/RekonsiliasiDokumenATM')
);
const RekonsiliasiDokumenFail = lazy(() =>
  import('../features/reconciliation/pages/RekonsiliasiDokumenFail')
);
const InputBranch = lazy(() => import('../features/master/pages/InputBranch'));
const UnggahLogEJ = lazy(() => import('../features/logej/pages/UnggahLogEJ'));
const ExportLogEJ = lazy(() => import('../features/logej/pages/ExportLogEJ'));
const Monitoring = lazy(() => import('../features/monitoring/pages/Monitoring'));
const ReconciliationList = lazy(() =>
  import('../features/reconciliation/pages/ReconciliationList')
);

const Router = (props) => {
  const token = useSelector((state) => state.auth.token);
  const isFirstLoggedIn = useSelector((state) => state.auth.isFirstLoggedIn);
  const profile = useSelector((state) => state.auth.profile);

  if (!token || !profile) {
    return (
      <Suspense fallback={<Loader show />}>
        <Routes>
          <Route path='/' element={<Login />} />
          <Route path='/login' element={<Login />} />
          <Route path='/confirmation' element={<Confirmation />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />
          <Route path='/new-password' element={<NewPassword />} />
          <Route path='/sent-email' element={<SentEmail />} />
          {/*
            v5 unauth block had a bare conditional navigate guarded by
            (!isFirstLoggedIn AND pathname === '/login') placed after the explicit
            '/login' route. Because v5 picked the first matching route, the explicit
            '/login' always won and that conditional was unreachable (dead in v5).
            It is relocated, NOT deleted, into the fallthrough element below — which
            only renders when no explicit path matched. For any unmatched path the
            original guard pathname === '/login' is false by definition, so this
            always resolves to Page404, identical to the v5 observable behavior.
          */}
          <Route
            path='*'
            element={
              !isFirstLoggedIn && window.location.pathname === '/login' ? (
                <Navigate to='/' replace />
              ) : (
                <Page404 />
              )
            }
          />
        </Routes>
      </Suspense>
    );
  }

  return (
    <Layout profile={profile}>
      <Suspense fallback={<Loader show />}>
        {profile.roleId === 3 ? (
        <Routes>
          <Route path='/' element={<Konfigurasi />} />
          {/* <Route path="/dashboard" exact component={Dashboard} /> */}
          <Route path='/configuration' element={<Konfigurasi />} />
          <Route path='/master' element={<Master />} />
          <Route path='/unggah-log-ej' element={<UnggahLogEJ />} />
          <Route path='/monitoring' element={<Monitoring />} />
          {/* <Route path="/rekonsiliasi" exact component={Rekonsiliasi} /> */}
          <Route path='/atm/:id' element={<DetailATM />} />
          <Route path='/add-atm' element={<InputATM />} />
          <Route path='/edit-atm/:id' element={<InputATM />} />
          <Route path='/user/:id' element={<DetailATM />} />
          <Route path='/add-user' element={<InputUser />} />
          <Route path='/edit-user' element={<InputUser />} />
          <Route path='/edit-user/:id' element={<InputUser />} />
          <Route path='/rekonsiliasi/:id' element={<DetailRekonsiliasi />} />
          <Route path='/replenishment/:id' element={<DetailReplenishment />} />
          <Route
            path='/inisiasi-ulang/form-inisiasi-ulang'
            element={<FormInisiasiUlang />}
          />
          <Route
            path='/inisiasi-ulang/lapor-inisiasi-ulang'
            element={<LaporanInisiasiUlang />}
          />
          <Route path='/logout' element={<Logout />} />
          <Route path='/add-branch' element={<InputBranch />} />
          {/*
            v5 roleId===3 block had a bare conditional navigate guarded by
            isFirstLoggedIn, placed after all explicit routes and before the
            fallthrough. In v5 it was only reachable when no explicit path
            matched (a would-be 404): when isFirstLoggedIn it sent such unmatched
            paths to '/' instead of Page404. Relocated, NOT deleted, into the
            fallthrough element below so explicit routes still win first and only
            truly-unmatched paths are affected — identical to the v5 behavior.
          */}
          <Route
            path='*'
            element={
              isFirstLoggedIn ? <Navigate to='/' replace /> : <Page404 />
            }
          />
        </Routes>
      ) : (
        <Routes>
          <Route path='/' element={<Dashboard />} />
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/profile' element={<InformasiAkun />} />
          <Route path='/rekonsiliasi' element={<ReconciliationList />} />
          <Route path='/atm/:id' element={<DetailATM />} />
          <Route path='/add-atm' element={<InputATM />} />
          <Route path='/edit-atm/:id' element={<InputATM />} />
          <Route path='/export-log-ej' element={<ExportLogEJ />} />
          <Route path='/rekonsiliasi/:id' element={<DetailRekonsiliasi />} />
          <Route
            path='/rekonsiliasi-document/:id'
            element={<DokumenRekonsiliasi />}
          />
          <Route path='/detail-file-rekon/:id' element={<DetailFileRekon />} />
          <Route path='/replenishment/:id' element={<DetailReplenishment />} />
          <Route path='/rekonsiliasi-dokumen' element={<RekonsiliasiDokumen />} />
          <Route
            path='/rekonsiliasi-dokumen/:tgl'
            element={<RekonsiliasiDokumenTgl />}
          />
          <Route
            path='/rekonsiliasi-dokumen/:tgl/:id'
            element={<RekonsiliasiDokumenATM />}
          />
          <Route
            path='/rekonsiliasi-dokumen-fail/:tgl/:id'
            element={<RekonsiliasiDokumenFail />}
          />
          <Route path='/unggah-statement' element={<UnggahStatement />} />
          <Route path='/add-notes/:id' element={<AddNotesReplenisment />} />
          <Route
            path='/inisiasi-ulang/form-inisiasi-ulang'
            element={<FormInisiasiUlang />}
          />
          <Route
            path='/inisiasi-ulang/lapor-inisiasi-ulang'
            element={<LaporanInisiasiUlang />}
          />
          <Route path='/logout' element={<Logout />} />
          {/*
            v5 non-admin block had the same bare conditional navigate guarded by
            isFirstLoggedIn after all explicit routes and before the fallthrough.
            Same semantics as the roleId===3 branch above: only reachable for
            unmatched paths, where isFirstLoggedIn sends them to '/' instead of
            Page404. Relocated, NOT deleted, into the fallthrough element so
            explicit routes still win first — identical to the v5 behavior.
          */}
          <Route
            path='*'
            element={
              isFirstLoggedIn ? <Navigate to='/' replace /> : <Page404 />
            }
          />
        </Routes>
        )}
      </Suspense>
    </Layout>
  );
};

export default Router;
