import React from 'react';

export const Button = ({ children, className = '', variant = 'primary', size = 'default', ...props }) => {
    const baseStyles = 'inline-flex items-center justify-center rounded-lg font-bold transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-sage-600 text-white hover:bg-sage-700 focus:ring-sage-500 shadow-md shadow-sage-200',
        destructive: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-md shadow-red-100',
        outline: 'border-2 border-softgray-200 bg-transparent text-softgray-700 hover:bg-softgray-50 hover:border-softgray-300',
        ghost: 'bg-transparent text-softgray-500 hover:bg-softgray-100 hover:text-softgray-700',
    };

    const sizes = {
        default: 'px-4 py-2 text-sm',
        sm: 'px-3 py-1.5 text-xs',
        lg: 'px-6 py-3 text-base',
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};
