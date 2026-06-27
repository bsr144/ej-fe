import React, { useState } from 'react';
import './layout.css';
import TopNav from './topnav/TopNav';
import Sidebar from './sidebar/Sidebar';
import { useNavigate, useLocation } from 'react-router-dom';

const Layout = props => {

    const [showDrawer, setShowDrawer] = useState(false);

    const { children, profile } = props;

    const navigate = useNavigate();
    const location = useLocation();
    const history = {
        push: (to, state) => navigate(to, { state }),
        replace: (to, state) => navigate(to, { replace: true, state }),
        goBack: () => navigate(-1),
        go: (n) => navigate(n),
        location,
    };

    return (
        <div className={`layout theme-mode-light theme-color-blue`}>
            <Sidebar
                history={history}
                location={location}
                navigate={navigate}
                match={{ params: {}, url: location.pathname, path: location.pathname }}
                profile={profile}
                showDrawer={showDrawer}
                closeDrawer={() => setShowDrawer(false)}
            />
            <div className="layout__content" onClick={showDrawer? () => setShowDrawer(false) : () => {}}>
                <TopNav profile={profile} onToggleDrawer={() => setShowDrawer(!showDrawer)}/>
                <div className="layout__content-main">
                    {children}
                </div>
            </div>
        </div>
    )
}

export default Layout;
