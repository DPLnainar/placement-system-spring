import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../services/ApiService';
import AdminHeader from '../../components/AdminHeader';

const ApplicationReviews = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        fetchApplications();
    }, [page]);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get(`/applications?page=${page}&size=20&sort=appliedAt,desc`);
            setApplications(response?.content || []);
            setTotalPages(response?.totalPages || 0);
        } catch (error) {
            console.error('Failed to fetch applications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (applicationId, newStatus) => {
        if (!window.confirm(`Are you sure you want to mark this application as ${newStatus}?`)) return;
        try {
            await ApiService.patch(`/applications/${applicationId}/status?status=${newStatus}`);
            fetchApplications();
        } catch (error) {
            alert('Failed to update status: ' + (error.response?.data?.message || error.message));
        }
    };

    const getStatusBadgeStyles = (status) => {
        switch (status) {
            case 'APPLIED': return { backgroundColor: '#e0f2fe', color: '#0369a1' };
            case 'SHORTLISTED': return { backgroundColor: '#fef3c7', color: '#92400e' };
            case 'ACCEPTED': return { backgroundColor: '#dcfce7', color: '#15803d' };
            case 'REJECTED': return { backgroundColor: '#fee2e2', color: '#991b1b' };
            case 'OFFERED': return { backgroundColor: '#f3e8ff', color: '#6b21a8' };
            default: return { backgroundColor: '#f1f5f9', color: '#475569' };
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
            <AdminHeader title="Application Reviews" />

            <div style={{ padding: '30px 40px' }}>
                <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
                            Review and manage student applications for placement drives
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#f1f5f9',
                            color: '#475569',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '14px'
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>Loading applications...</div>
                ) : applications.length === 0 ? (
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        padding: '60px',
                        textAlign: 'center',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📂</div>
                        <h3 style={{ color: '#1e293b', marginBottom: '8px' }}>No applications found</h3>
                        <p style={{ color: '#64748b' }}>Wait for students to start applying to drives</p>
                    </div>
                ) : (
                    <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                            <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                <tr>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Student</th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Role</th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Company</th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Applied On</th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Status</th>
                                    <th style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: '#475569' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.map(app => {
                                    const style = getStatusBadgeStyles(app.status);
                                    return (
                                        <tr key={app.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '16px' }}>
                                                <div style={{ fontWeight: '600', color: '#1e293b' }}>{app.studentName}</div>
                                                <div style={{ fontSize: '12px', color: '#64748b' }}>{app.studentEmail}</div>
                                            </td>
                                            <td style={{ padding: '16px', color: '#334155' }}>{app.jobRole}</td>
                                            <td style={{ padding: '16px', color: '#334155' }}>{app.companyName}</td>
                                            <td style={{ padding: '16px', color: '#64748b' }}>{new Date(app.appliedAt).toLocaleDateString()}</td>
                                            <td style={{ padding: '16px' }}>
                                                <span style={{
                                                    padding: '4px 12px',
                                                    borderRadius: '12px',
                                                    fontSize: '12px',
                                                    fontWeight: '600',
                                                    backgroundColor: style.backgroundColor,
                                                    color: style.color
                                                }}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px', textAlign: 'right' }}>
                                                {app.status === 'APPLIED' && (
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                        <button
                                                            onClick={() => handleStatusUpdate(app.id, 'SHORTLISTED')}
                                                            style={{
                                                                padding: '6px 12px',
                                                                backgroundColor: '#fef3c7',
                                                                color: '#92400e',
                                                                border: 'none',
                                                                borderRadius: '6px',
                                                                cursor: 'pointer',
                                                                fontSize: '12px',
                                                                fontWeight: '600'
                                                            }}
                                                        >
                                                            Shortlist
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusUpdate(app.id, 'REJECTED')}
                                                            style={{
                                                                padding: '6px 12px',
                                                                backgroundColor: '#fee2e2',
                                                                color: '#991b1b',
                                                                border: 'none',
                                                                borderRadius: '6px',
                                                                cursor: 'pointer',
                                                                fontSize: '12px',
                                                                fontWeight: '600'
                                                            }}
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}
                                                {app.status === 'SHORTLISTED' && (
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                        <button
                                                            onClick={() => handleStatusUpdate(app.id, 'ACCEPTED')}
                                                            style={{
                                                                padding: '6px 12px',
                                                                backgroundColor: '#dcfce7',
                                                                color: '#15803d',
                                                                border: 'none',
                                                                borderRadius: '6px',
                                                                cursor: 'pointer',
                                                                fontSize: '12px',
                                                                fontWeight: '600'
                                                            }}
                                                        >
                                                            Accept
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div style={{ padding: '20px', display: 'flex', justifyContent: 'center', gap: '8px', borderTop: '1px solid #f1f5f9' }}>
                                <button
                                    onClick={() => setPage(Math.max(0, page - 1))}
                                    disabled={page === 0}
                                    style={{
                                        padding: '8px 16px',
                                        backgroundColor: page === 0 ? '#f1f5f9' : '#3b82f6',
                                        color: page === 0 ? '#94a3b8' : 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: page === 0 ? 'not-allowed' : 'pointer',
                                        fontSize: '13px'
                                    }}
                                >
                                    ← Previous
                                </button>
                                <span style={{ padding: '8px 16px', color: '#64748b', fontSize: '13px' }}>
                                    Page {page + 1} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                                    disabled={page >= totalPages - 1}
                                    style={{
                                        padding: '8px 16px',
                                        backgroundColor: page >= totalPages - 1 ? '#f1f5f9' : '#3b82f6',
                                        color: page >= totalPages - 1 ? '#94a3b8' : 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                                        fontSize: '13px'
                                    }}
                                >
                                    Next →
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ApplicationReviews;
