import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/ApiService';
import { useAuthStore } from '../store/useStore';

const ModeratorStudentManagement = () => {
    const queryParams = new URLSearchParams(window.location.search);
    const filterFromUrl = queryParams.get('filter') || 'all';

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [activeFilter, setActiveFilter] = useState(filterFromUrl);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');

    const navigate = useNavigate();
    const { user: currentUser } = useAuthStore();

    useEffect(() => {
        fetchStudents();
    }, [currentPage, searchTerm, activeFilter]);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            let endpoint = '';

            if (searchTerm) {
                endpoint = `/students/profiles?query=${searchTerm}&page=${currentPage}&size=10`;
            } else if (activeFilter === 'placed') {
                endpoint = `/students/profiles/my-department/placed?page=${currentPage}&size=10`;
            } else {
                endpoint = `/students/profiles/my-department?page=${currentPage}&size=10`;
            }

            const response = await ApiService.get(endpoint);
            setStudents(response?.content || []);
            setTotalPages(response?.totalPages || 0);
        } catch (error) {
            console.error('Failed to fetch students:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (studentUserId, currentStatus) => {
        if (!window.confirm(`Are you sure you want to ${currentStatus ? 'block' : 'unblock'} this student?`)) {
            return;
        }
        try {
            await ApiService.patch(`/students/profiles/${studentUserId}/toggle-status?isActive=${!currentStatus}`);
            fetchStudents();
        } catch (error) {
            alert('Failed to update status: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleFileUpload = async () => {
        if (!uploadFile) {
            setUploadError('Please select a file');
            return;
        }
        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append('file', uploadFile);
            const res = await ApiService.post('/students/import', formData);
            alert(`Import successful: ${res.success} imported, ${res.failure} failed.`);
            setShowUploadModal(false);
            setUploadFile(null);
            fetchStudents();
        } catch (error) {
            setUploadError(error.response?.data?.message || error.message);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: '#f8fafc',
            fontFamily: "'Inter', sans-serif",
            padding: '40px 20px'
        }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <div>
                        <h1 style={{ fontSize: '32px', fontWeight: '800', background: 'linear-gradient(to right, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
                            Student Management
                        </h1>
                        <p style={{ color: '#94a3b8', marginTop: '8px' }}>Manage students in your department</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button onClick={() => navigate('/dashboard')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc', cursor: 'pointer', fontWeight: '600', backdropFilter: 'blur(10px)' }}>
                            Back to Dashboard
                        </button>
                        <button onClick={() => setShowUploadModal(true)} style={{ padding: '10px 20px', background: 'linear-gradient(to right, #3b82f6, #2563eb)', border: 'none', borderRadius: '12px', color: 'white', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)' }}>
                            + Bulk Import
                        </button>
                    </div>
                </div>

                {/* Search & Stats Card */}
                <div style={{ background: 'rgba(30, 41, 59, 0.7)', backdropFilter: 'blur(20px)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', padding: '30px', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                        {[
                            { label: 'All Students', value: 'all' },
                            { label: 'Placement Ready', value: 'placed' }
                        ].map(f => (
                            <button
                                key={f.value}
                                onClick={() => {
                                    setActiveFilter(f.value);
                                    setCurrentPage(0);
                                }}
                                style={{
                                    padding: '8px 20px',
                                    borderRadius: '100px',
                                    border: '1px solid',
                                    borderColor: activeFilter === f.value ? '#38bdf8' : 'rgba(255,255,255,0.1)',
                                    background: activeFilter === f.value ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                                    color: activeFilter === f.value ? '#38bdf8' : '#94a3b8',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    transition: 'all 0.3s'
                                }}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                    <input
                        type="text"
                        placeholder="Search by name, email or roll number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: '100%', padding: '14px 20px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white', fontSize: '16px' }}
                    />
                </div>

                {/* Table */}
                <div style={{ background: 'rgba(30, 41, 59, 0.7)', backdropFilter: 'blur(20px)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: 'rgba(15, 23, 42, 0.3)' }}>
                            <tr>
                                <th style={{ padding: '20px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>Student</th>
                                <th style={{ padding: '20px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>Roll Number</th>
                                <th style={{ padding: '20px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>CGPA</th>
                                <th style={{ padding: '20px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>Status</th>
                                <th style={{ padding: '20px', textAlign: 'right', color: '#94a3b8', fontWeight: '600' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Loading students...</td></tr>
                            ) : students.length === 0 ? (
                                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>No students found.</td></tr>
                            ) : students.map((s) => (
                                <tr key={s.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ fontWeight: '600', color: '#f8fafc' }}>{s.firstName} {s.lastName}</div>
                                        <div style={{ fontSize: '13px', color: '#94a3b8' }}>{s.email}</div>
                                    </td>
                                    <td style={{ padding: '20px' }}>
                                        <code style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '2px 8px', borderRadius: '4px', color: '#38bdf8' }}>
                                            {s.rollNumber}
                                        </code>
                                    </td>
                                    <td style={{ padding: '20px' }}><span style={{ color: '#38bdf8', fontWeight: '700' }}>{s.cgpa || 'N/A'}</span></td>
                                    <td style={{ padding: '20px' }}>
                                        <span style={{ padding: '4px 12px', borderRadius: '100px', fontSize: '12px', fontWeight: '600', background: s.isActive === false ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: s.isActive === false ? '#ef4444' : '#10b981', border: `1px solid ${s.isActive === false ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}` }}>
                                            {s.isActive === false ? 'Blocked' : 'Active'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '20px', textAlign: 'right' }}>
                                        <button
                                            onClick={() => handleToggleStatus(s.userId, s.isActive !== false)}
                                            style={{ padding: '6px 16px', background: s.isActive === false ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', border: 'none', borderRadius: '8px', color: s.isActive === false ? '#10b981' : '#ef4444', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}
                                        >
                                            {s.isActive === false ? 'Unblock' : 'Block'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Upload Modal */}
            {showUploadModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#1e293b', padding: '40px', borderRadius: '24px', width: '100%', maxWidth: '500px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>Bulk Import Students</h2>
                        <input
                            type="file"
                            accept=".csv,.xlsx"
                            onChange={(e) => setUploadFile(e.target.files[0])}
                            style={{ width: '100%', padding: '30px', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '16px', marginBottom: '20px', cursor: 'pointer' }}
                        />
                        {uploadError && <p style={{ color: '#ef4444', fontSize: '14px', marginBottom: '20px' }}>{uploadError}</p>}
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setShowUploadModal(false)} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#94a3b8', cursor: 'pointer' }}>Cancel</button>
                            <button onClick={handleFileUpload} disabled={isUploading} style={{ padding: '10px 24px', background: '#3b82f6', border: 'none', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
                                {isUploading ? 'Uploading...' : 'Confirm Import'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ModeratorStudentManagement;
