import React, {useEffect, useId, useRef, useState} from 'react';
import { ReactComponent as ChevronDown } from '../../assets/icons/chevron-down.svg';
import './dropdown.css';


const Dropdown = props => {

    const { value, options, onChange, style, styleValue, containerStyle, disabledClick, placeholder = '' } = props;

    const dropdown_toggle_el = useRef(null)
    const dropdown_content_el = useRef(null)
    const listboxId = useId();

    const [isOpen, setOpen] = useState(false);

    useEffect(() => {
        if (!isOpen) return undefined;
        const handleMouseDown = (e) => {
            if (
                dropdown_toggle_el.current && dropdown_toggle_el.current.contains(e.target)
            ) {
                return;
            }
            if (
                dropdown_content_el.current && !dropdown_content_el.current.contains(e.target)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleMouseDown);
        return () => document.removeEventListener('mousedown', handleMouseDown);
    }, [isOpen]);

    const onSelected = (value) => {
        if(onChange) onChange(value);
        setOpen(false);
    }

    const onToggle = () => {
        if (disabledClick) return;
        setOpen((prev) => !prev);
    }

    const onHeaderKeyDown = (e) => {
        if (disabledClick) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((prev) => !prev);
        } else if (e.key === 'Escape') {
            setOpen(false);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(false);
        }
    }

    return (
        <div className="dropdown">
            <div
                ref={disabledClick? null : dropdown_toggle_el}
                className="dropdown-header"
                style={containerStyle? containerStyle : style}
                role="combobox"
                tabIndex={disabledClick? -1 : 0}
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                aria-controls={listboxId}
                onClick={onToggle}
                onKeyDown={onHeaderKeyDown}
            >
                {value?.name ? (<div className="dropdown-value" style={styleValue}>{value?.name}</div>) : (
                  <div className="dropdown-value" style={styleValue}><span style={{color: "lightgray"}}>{placeholder}</span></div>
                )}
                <div className="dropdown-chevron">
                    <ChevronDown />
                </div>
            </div>
            {isOpen && (
                <div ref={dropdown_content_el} id={listboxId} role="listbox" className="dropdown-list" style={style}>
                    {options.map(item => (
                        <div
                            className="dropdown-listitem"
                            role="option"
                            aria-selected={value?.value === item.value}
                            onClick={() => onSelected(item)}
                            key={item.value}
                        ><span style={{color: item.value ? 'black' : 'grey'}}>{item.name}</span></div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default Dropdown
