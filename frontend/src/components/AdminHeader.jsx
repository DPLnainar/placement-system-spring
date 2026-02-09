import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/useStore';
import ApiService from '../services/ApiService';

const AdminHeader = ({ title }) => {
    const [college, setCollege] = useState(null);
    const navigate = useNavigate();
    const { logout: storeLogout, user } = useAuthStore();

    useEffect(() => {
        if (user?.role !== 'SUPER_ADMIN') {
            fetchCollegeInfo();
        }
    }, [user?.role]);

    const fetchCollegeInfo = async () => {
        try {
            const data = await ApiService.get('/college/me');
            setCollege(data);
        } catch (error) {
            console.error('Failed to fetch college info for header:', error);
        }
    };

    const handleLogout = async () => {
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            storeLogout();
            navigate('/login', { replace: true });
        }
    };

    return (
        <header style={{
            backgroundColor: 'white',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            padding: '15px 0',
            position: 'sticky',
            top: 0,
            zIndex: 100,
        }}>
            <div style={{
                maxWidth: '1400px',
                margin: '0 auto',
                padding: '0 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                        {title}
                    </h1>
                    {college && user?.role !== 'SUPER_ADMIN' && (
                        <div style={{
                            paddingLeft: '15px',
                            borderLeft: '2px solid #e2e8f0',
                            display: 'flex',
                            flexDirection: 'column'
                        }}>
                            <span style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>
                                🏫 {college.name}
                            </span>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>
                                📍 {college.city}, {college.state}
                            </span>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ color: '#1e293b', fontSize: '14px', fontWeight: 'bold' }}>
                            {user?.fullName || 'Admin'}
                        </div>
                        <div style={{ color: '#64748b', fontSize: '12px' }}>
                            {user?.role?.replace('_', ' ')}
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: '#fee2e2',
                            color: '#991b1b',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '600',
                            transition: 'background-color 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#fecaca'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#fee2e2'}
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
