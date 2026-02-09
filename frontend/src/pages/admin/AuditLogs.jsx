import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AuditLogs = () => {
    const navigate = useNavigate();
    const [filter, setFilter] = useState('ALL');

    // Mock data or empty state for now
    const logs = [];

    return (
        <div style={{ padding: '40px', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
            <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', margin: '0 0 8px 0' }}>
                        📝 Audit Logs
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
                        Track system activities and security events
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    >
                        <option value="ALL">All Events</option>
                        <option value="LOGIN">Logins</option>
                        <option value="DATA_CHANGE">Data Changes</option>
                        <option value="SECURITY">Security</option>
                    </select>
                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#e2e8f0',
                            color: '#475569',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden', padding: '60px', textAlign: 'center' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>No audit logs found</h3>
                <p style={{ color: '#64748b' }}>There are no recorded activities for the selected period.</p>
            </div>
        </div>
    );
};

export default AuditLogs;
