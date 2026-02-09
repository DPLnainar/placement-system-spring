import React from 'react';

export const Card = ({ children, className = '' }) => (
    <div className={`rounded-3xl border border-softgray-200 bg-white shadow-sm overflow-hidden ${className}`}>
        {children}
    </div>
);

export const CardHeader = ({ children, className = '' }) => (
    <div className={`p-6 border-b border-softgray-100 ${className}`}>
        {children}
    </div>
);

export const CardDescription = ({ children, className = '' }) => (
    <p className={`text-[10px] font-bold text-softgray-400 uppercase tracking-widest mt-1 italic ${className}`}>
        {children}
    </p>
);

export const CardTitle = ({ children, className = '' }) => (
    <h3 className={`text-xs font-black text-softgray-900 uppercase tracking-[0.2em] flex items-center gap-2 ${className}`}>
        {children}
    </h3>
);

export const CardContent = ({ children, className = '' }) => (
    <div className={`p-6 ${className}`}>
        {children}
    </div>
);
