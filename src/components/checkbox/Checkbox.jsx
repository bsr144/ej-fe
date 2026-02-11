import React from 'react';
import './checkbox.css';

const Checkbox = props => {

    const { checked, label, style, onChange, className } = props;

    return (
        <div className="checkbox-container" style={style}>
            <label className="checkmark-container">{""}
                <input type="checkbox" checked={checked} onChange={onChange} className={className}/>
                <span className="checkbox-checkmark"></span>
            </label>
            <label className="label-checkbox">{label}</label>
        </div>
    )
}

export default Checkbox;