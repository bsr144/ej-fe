import React, {useRef, useState} from 'react';
import { ReactComponent as ChevronDown } from '../../assets/icons/chevron-down.svg'; 
import './dropdown.css';

const clickOutsideRef = (content_ref, toggle_ref, onChangeOpen, isOpen) => {
    document.addEventListener('mousedown', (e) => {
        if (toggle_ref.current && toggle_ref.current.contains(e.target)) {
            onChangeOpen(!isOpen)
        } else {
            if (content_ref.current && !content_ref.current.contains(e.target)) {
                onChangeOpen(!isOpen)
            }
        }
    })
}


const DropdownInsideTable = props => {

    const { value, options, onChange, style, styleValue, containerStyle } = props;

    const dropdown_toggle_el = useRef(null)
    const dropdown_content_el = useRef(null)

    const dropdown_toggle_po = useRef(null)

    const [isOpen, setOpen] = useState(false);

    clickOutsideRef(dropdown_content_el, dropdown_toggle_el, setOpen, isOpen);

    const onSelected = (value) => {
        if(onChange) onChange(value);
        setOpen(false);
    }
    
    return (
        <div className="dropdown">
            <div ref={dropdown_toggle_po} onClick={() => isOpen? {} : setOpen(true)} className="dropdown-header" style={containerStyle? containerStyle : style}>
                <div className="dropdown-value" style={styleValue}>{value.name}</div>
                <div className="dropdown-chevron">
                    <ChevronDown />
                </div>
            </div>
            {isOpen && (
                <div 
                    ref={dropdown_content_el} 
                    className="dropdown-list-inside-table" 
                >
                    {options.map(item => (
                        <div 
                            className="dropdown-listitem"
                            onClick={item.onPress? item.onPress : () => onSelected(item)} 
                            key={item.value} 
                        >{item.name}</div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default DropdownInsideTable;