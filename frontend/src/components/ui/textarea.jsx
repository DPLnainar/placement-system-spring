import React from 'react';

export const Textarea = ({ className = '', ...props }) => {
    return (
        <textarea
            className={`flex min-h-[80px] w-full rounded-xl border border-softgray-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-softgray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all ${className}`}
            {...props}
        />
    );
};
