import React from 'react';

export const Label = ({ children, className = '', ...props }) => {
    return (
        <label
            className={`text-[10px] font-bold text-softgray-500 uppercase tracking-widest leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
            {...props}
        >
            {children}
        </label>
    );
};
