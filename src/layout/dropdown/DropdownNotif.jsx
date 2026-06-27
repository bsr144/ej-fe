import React, {useRef} from 'react'

import './dropdown-notif.css';

const clickOutsideRef = (content_ref, toggle_ref) => {
    document.addEventListener('mousedown', (e) => {
        // user click toggle
        if (toggle_ref.current && toggle_ref.current.contains(e.target)) {
            content_ref.current.classList.toggle('active')
        } else {
            // user click outside toggle and content
            if (content_ref.current && !content_ref.current.contains(e.target)) {
                content_ref.current.classList.remove('active')
            }
        }
    })
}

const DropdownNotif = props => {

    const dropdown_toggle_el = useRef(null)
    const dropdown_content_el = useRef(null)

    clickOutsideRef(dropdown_content_el, dropdown_toggle_el);

    const onClickNotificatioItem = () => {
        dropdown_content_el.current.classList.remove('active');
    }
    
    return (
        <div className='dropdown-notif'>
            <button ref={dropdown_toggle_el} className="dropdown-notif-toggle">
                {props.icon}
            </button>
            <div ref={dropdown_content_el} className="dropdown-notif-content">
                <div className="notify-header">
                    <div className="notify-header-title">Notifications</div>
                    <div className="notify-header-a-label notify-a-label">Mark all as read</div>
                </div>
                <div className="notify-item" onClick={onClickNotificatioItem}>
                    <div className="notify-img-container">
                        <img className="notify-img" alt="info-notif" src={new URL('../../assets/images/notif-success.png', import.meta.url).href}/>
                    </div>
                    <div className="notify-info">
                        <div className="notify-info-header">
                            <div className="notify-title">Inisiasi Disetujui</div>
                            <div className="notify-time">1j yang lalu</div>
                        </div>
                        <div className="notify-info-body">
                            <p>Agus Susanto telah menyetujui inisiasi isi ulang ID Replenishment <span>12748291</span></p>
                        </div>
                    </div>
                </div>
                <div className="notify-item" onClick={onClickNotificatioItem}>
                    <div className="notify-img-container">
                        <img className="notify-img" alt="info-notif" src={new URL('../../assets/images/notif-error.png', import.meta.url).href}/>
                    </div>
                    <div className="notify-info">
                        <div className="notify-info-header">
                            <div className="notify-title">Inisiasi Disetujui</div>
                            <div className="notify-time">1j yang lalu</div>
                        </div>
                        <div className="notify-info-body">
                            <p>Agus Susanto telah menyetujui inisiasi isi ulang ID Replenishment <span>12748291</span></p>
                        </div>
                    </div>
                </div>
                <div className="notify-item" onClick={onClickNotificatioItem}>
                    <div className="notify-img-container">
                        <img className="notify-img" alt="info-notif" src={new URL('../../assets/images/notif-success.png', import.meta.url).href}/>
                    </div>
                    <div className="notify-info">
                        <div className="notify-info-header">
                            <div className="notify-title">Inisiasi Disetujui</div>
                            <div className="notify-time">1j yang lalu</div>
                        </div>
                        <div className="notify-info-body">
                            <p>Agus Susanto telah menyetujui inisiasi isi ulang ID Replenishment <span>12748291</span></p>
                        </div>
                    </div>
                </div>
                <div className="notify-item" onClick={onClickNotificatioItem}>
                    <div className="notify-img-container">
                        <img className="notify-img" alt="info-notif" src={new URL('../../assets/images/notif-warning.png', import.meta.url).href}/>
                    </div>
                    <div className="notify-info">
                        <div className="notify-info-header">
                            <div className="notify-title">Inisiasi Disetujui</div>
                            <div className="notify-time">1j yang lalu</div>
                        </div>
                        <div className="notify-info-body">
                            <p>Agus Susanto telah menyetujui inisiasi isi ulang ID Replenishment <span>12748291</span></p>
                        </div>
                    </div>
                </div>
                <div className="notify-footer-a-label notify-a-label">Lihat Selengkapnya</div>
            </div>
        </div>
    )
}

export default DropdownNotif;
