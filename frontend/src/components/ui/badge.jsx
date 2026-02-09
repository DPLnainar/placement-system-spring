import React from 'react';

export const Badge = ({ children, className = '', variant = 'primary' }) => {
    const variants = {
        primary: 'bg-sage-100 text-sage-700 border-sage-200',
        secondary: 'bg-softgray-100 text-softgray-700 border-softgray-200',
        success: 'bg-green-100 text-green-700 border-green-200',
        warning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        destructive: 'bg-red-100 text-red-700 border-red-200',
    };

    return (
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest transition-colors ${variants[variant]} ${className}`}>
            {children}
        </span>
    );
};
