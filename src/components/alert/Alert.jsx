import React, { useEffect, useId, useRef } from 'react';
import './alert.css';
import Button from '../button/Button';

const Alert = (props) => {
    const {
        show,
        modalClosed,
        message,
        buttonText,
        buttonText2,
        onBtnPress,
        isError,
        onBackPress,
        noImg,
    } = props;

    const contentRef = useRef(null);
    const previouslyFocused = useRef(null);
    const messageId = useId();

    useEffect(() => {
        if (show) {
            previouslyFocused.current = document.activeElement;
            if (contentRef.current) contentRef.current.focus();
        } else if (previouslyFocused.current && previouslyFocused.current.focus) {
            previouslyFocused.current.focus();
            previouslyFocused.current = null;
        }
    }, [show]);

    const handleOnBackPress = (event) => {
        event.preventDefault();
        modalClosed();
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            if (onBackPress) {
                onBackPress(event);
            } else if (modalClosed) {
                modalClosed();
            }
        }
    };

    return (
        <div
            onClick={onBackPress ? onBackPress : handleOnBackPress}
            onKeyDown={handleKeyDown}
            className={`alert-container ${show ? 'active' : ''}`}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className='alert-content'
                role='alertdialog'
                aria-modal='true'
                aria-labelledby={messageId}
                tabIndex={-1}
                ref={contentRef}
            >
                {!noImg && (
                    <img
                        className='alert-image'
                        alt='Alert Info'
                        src={
                            isError
                                ? new URL('../../assets/images/cross-image.png', import.meta.url).href
                                : new URL('../../assets/images/checked-image.png', import.meta.url).href
                        }
                    />
                )}
                <div id={messageId} className='alert-message'>{message}</div>
                <div className='alert-button'>
                    {onBtnPress && modalClosed && buttonText2 && (
                        <Button
                            className='btn-default'
                            title={buttonText2 ? buttonText2 : 'Cancel'}
                            onClick={modalClosed}
                        />
                    )}
                    <Button
                        title={buttonText ? buttonText : 'OK'}
                        onClick={onBtnPress ? onBtnPress : modalClosed}
                    />
                </div>
            </div>
        </div>
    );
};

export default Alert;
