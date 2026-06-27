import React, { useEffect, useId, useRef } from 'react';
import './modal.css';
import { ReactComponent as CloseSvg } from '../../assets/icons/close.svg';

const Modal = props => {

    const { show, modalClosed, useHeader, title, body, style, className, styleHeader } = props;

    let newClassName = className? className : "modal-content";

    const contentRef = useRef(null);
    const previouslyFocused = useRef(null);
    const titleId = useId();

    useEffect(() => {
        if (show) {
            previouslyFocused.current = document.activeElement;
            if (contentRef.current) contentRef.current.focus();
        } else if (previouslyFocused.current && previouslyFocused.current.focus) {
            previouslyFocused.current.focus();
            previouslyFocused.current = null;
        }
    }, [show]);

    const onBackPress = (event) => {
        event.preventDefault();
        modalClosed();
    }

    const onKeyDown = (event) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            modalClosed();
        }
    }

    const onCloseKeyDown = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            modalClosed();
        }
    }

    return (
        <div onClick={onBackPress} onKeyDown={onKeyDown} className={`modal ${show? 'active' : ''}`}>
            <div
                ref={contentRef}
                onClick={(e) => e.stopPropagation()}
                className={newClassName}
                style={style}
                role="dialog"
                aria-modal="true"
                aria-labelledby={useHeader? titleId : undefined}
                tabIndex={-1}
            >
                {useHeader && <div className="modal-header" style={styleHeader}>
                    <label id={titleId} className="modal-title">{title}</label>
                    <CloseSvg
                        className="modal-close"
                        role="button"
                        aria-label="Tutup"
                        tabIndex={0}
                        onClick={onBackPress}
                        onKeyDown={onCloseKeyDown}
                    />
                </div>}
                <div className="modal-body">
                    {body? body: props.children}
                </div>
            </div>
        </div>
    )
}

export default Modal;
