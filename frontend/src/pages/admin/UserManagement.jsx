import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../services/ApiService';
import AdminHeader from '../../components/AdminHeader';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [deptFilter, setDeptFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const navigate = useNavigate();

    // Bulk Upload State
    const [uploadFile, setUploadFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');

    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        firstName: '',
        lastName: '',
        phoneNumber: '',
        departmentId: '',
        role: '',
        isActive: true
    });

    const [showManualAddModal, setShowManualAddModal] = useState(false);
    const [manualAddForm, setManualAddForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phoneNumber: '',
        role: 'MODERATOR',
        departmentId: '',
        departmentName: ''
    });

    useEffect(() => {
        if (selectedUser) {
            setEditForm({
                firstName: selectedUser.firstName || '',
                lastName: selectedUser.lastName || '',
                phoneNumber: selectedUser.phoneNumber || '',
                departmentId: selectedUser.departmentId || '',
                role: selectedUser.role || '',
                isActive: selectedUser.isActive ?? true
            });
            setIsEditing(false);
        }
    }, [selectedUser]);

    useEffect(() => {
        fetchUsers();
        fetchDepartments();
    }, [currentPage]);

    useEffect(() => {
        applyFilters();
    }, [users, searchTerm, roleFilter, deptFilter, statusFilter]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get(`/users?page=${currentPage}&size=20`);
            setUsers(response?.content || []);
            setTotalPages(response?.totalPages || 0);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateUser = async () => {
        try {
            setLoading(true);
            const response = await ApiService.put(`/users/${selectedUser.id}`, editForm);
            alert(response.message || 'User updated successfully');
            setSelectedUser(null);
            setIsEditing(false);
            fetchUsers(); // Refresh the list
        } catch (error) {
            console.error('Failed to update user:', error);
            alert(error.message || 'Failed to update user');
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await ApiService.get('/departments');
            setDepartments(Array.isArray(response) ? response : (response?.data || response || []));
        } catch (error) {
            console.error('Failed to fetch departments:', error);
        }
    };

    const applyFilters = () => {
        let filtered = [...users];

        if (searchTerm) {
            filtered = filtered.filter(user =>
                user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (roleFilter !== 'ALL') {
            filtered = filtered.filter(user => user.role === roleFilter);
        }

        if (deptFilter !== 'ALL') {
            filtered = filtered.filter(user => user.departmentId === deptFilter);
        }

        if (statusFilter !== 'ALL') {
            filtered = filtered.filter(user => {
                if (statusFilter === 'VERIFIED') return user.isVerified === true;
                if (statusFilter === 'UNVERIFIED') return user.isVerified === false;
                if (statusFilter === 'ACTIVE') return user.isActive === true;
                if (statusFilter === 'FROZEN') return user.isActive === false;
                return true;
            });
        }

        setFilteredUsers(filtered);
    };

    const handleFileUpload = (e) => {
        setUploadFile(e.target.files[0]);
        setUploadError('');
    };

    const handleUploadStudents = async () => {
        if (!uploadFile) {
            setUploadError('Please select a file to upload');
            return;
        }

        try {
            setIsUploading(true);
            setUploadError('');
            const formData = new FormData();
            formData.append('file', uploadFile);

            const response = await ApiService.post('/students/import', formData);

            const stats = response.stats || response;
            alert(`Success! ${stats.success || 0} students imported. ${stats.failure || 0} failed.`);

            if (stats.failure > 0 && stats.errors) {
                console.error('Import errors:', stats.errors);
            }

            setShowAddModal(false);
            setUploadFile(null);
            fetchUsers(); // Refresh the list
        } catch (err) {
            setUploadError(err.message || 'Failed to upload students');
        } finally {
            setIsUploading(false);
        }
    };

    const handleAddManualUser = async () => {
        try {
            setLoading(true);
            const response = await ApiService.post('/users', manualAddForm);
            alert(response.message || 'User created successfully');
            setShowManualAddModal(false);
            setManualAddForm({
                firstName: '',
                lastName: '',
                email: '',
                password: '',
                phoneNumber: '',
                role: 'MODERATOR',
                departmentId: '',
                departmentName: ''
            });
            fetchUsers();
        } catch (error) {
            console.error('Failed to create user:', error);
            alert(error.message || 'Failed to create user');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to permanently delete this user? This action cannot be undone.')) {
            return;
        }
        try {
            setLoading(true);
            await ApiService.delete(`/users/${userId}`);
            alert('User deleted successfully');
            setSelectedUser(null);
            fetchUsers();
        } catch (error) {
            console.error('Failed to delete user:', error);
            alert(error.message || 'Failed to delete user');
        } finally {
            setLoading(false);
        }
    };

    const downloadTemplate = () => {
        const csvContent = "email,rollnumber,firstname,lastname,department,cgpa,graduationyear,phone\nstudent1@college.edu,CS2024001,John,Doe,CSE,8.5,2024,9876543210\nstudent2@college.edu,CS2024002,Jane,Smith,ECE,9.0,2024,9876543211";
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'student_import_template.csv';
        a.click();
    };

    const getRoleBadgeColor = (role) => {
        switch (role) {
            case 'ADMIN': return '#8b5cf6';
            case 'MODERATOR': return '#3b82f6';
            case 'STUDENT': return '#10b981';
            case 'SUPER_ADMIN': return '#f59e0b';
            default: return '#64748b';
        }
    };

    const getStatusBadge = (user) => {
        if (user.role === 'STUDENT') {
            return user.isVerified ? (
                <span style={{ padding: '4px 12px', backgroundColor: '#d1fae5', color: '#065f46', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                    ✓ Verified
                </span>
            ) : (
                <span style={{ padding: '4px 12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                    ⚠ Unverified
                </span>
            );
        }
        return user.isActive ? (
            <span style={{ padding: '4px 12px', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                ✓ Active
            </span>
        ) : (
            <span style={{ padding: '4px 12px', backgroundColor: '#f1f5f9', color: '#64748b', borderRadius: '12px', fontSize: '12px', fontWeight: '600', border: '1px solid #cbd5e1' }}>
                ❄ Frozen
            </span>
        );
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
            <AdminHeader title="User Management" />

            <div style={{ padding: '30px 40px' }}>
                {/* Actions & Filters Header */}
                <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
                            Manage students, moderators, and administrators
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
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
                        <button
                            onClick={() => setShowManualAddModal(true)}
                            style={{
                                padding: '10px 24px',
                                backgroundColor: 'white',
                                color: '#3b82f6',
                                border: '1px solid #3b82f6',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '14px'
                            }}
                        >
                            + Add Moderator
                        </button>
                        <button
                            onClick={() => setShowAddModal(true)}
                            style={{
                                padding: '10px 24px',
                                backgroundColor: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '14px',
                                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                            }}
                        >
                            + Bulk Upload Students
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    marginBottom: '24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '16px' }}>
                        <input
                            type="text"
                            placeholder="🔍 Search by name, email, or roll number..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                padding: '12px 16px',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        />
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            style={{
                                padding: '12px 16px',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        >
                            <option value="ALL">All Roles</option>
                            <option value="STUDENT">Students</option>
                            <option value="MODERATOR">Moderators</option>
                            <option value="ADMIN">Admins</option>
                        </select>
                        <select
                            value={deptFilter}
                            onChange={(e) => setDeptFilter(e.target.value)}
                            style={{
                                padding: '12px 16px',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        >
                            <option value="ALL">All Departments</option>
                            {departments.map(dept => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </select>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{
                                padding: '12px 16px',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}
                        >
                            <option value="ALL">All Status</option>
                            <option value="VERIFIED">Verified</option>
                            <option value="UNVERIFIED">Unverified</option>
                            <option value="ACTIVE">Active</option>
                            <option value="FROZEN">Frozen (Deactivated)</option>
                        </select>
                    </div>
                </div>

                {/* Users Table */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    overflow: 'hidden'
                }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Name</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Email</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Role</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Department</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Status</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#475569' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                                        Loading users...
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '16px' }}>
                                            <div style={{ fontWeight: '600', color: '#1e293b' }}>
                                                {user.firstName} {user.lastName}
                                            </div>
                                            {user.rollNumber && (
                                                <div style={{ fontSize: '12px', color: '#64748b' }}>{user.rollNumber}</div>
                                            )}
                                        </td>
                                        <td style={{ padding: '16px', color: '#475569' }}>{user.email}</td>
                                        <td style={{ padding: '16px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                backgroundColor: getRoleBadgeColor(user.role) + '20',
                                                color: getRoleBadgeColor(user.role),
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: '600'
                                            }}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px', color: '#475569' }}>
                                            {user.departmentName || '-'}
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            {getStatusBadge(user)}
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <button
                                                onClick={() => setSelectedUser(user)}
                                                style={{
                                                    padding: '6px 12px',
                                                    backgroundColor: '#f1f5f9',
                                                    color: '#475569',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px',
                                                    fontWeight: '600'
                                                }}
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div style={{ padding: '20px', display: 'flex', justifyContent: 'center', gap: '8px', borderTop: '1px solid #f1f5f9' }}>
                            <button
                                onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                                disabled={currentPage === 0}
                                style={{
                                    padding: '8px 16px',
                                    backgroundColor: currentPage === 0 ? '#f1f5f9' : '#3b82f6',
                                    color: currentPage === 0 ? '#94a3b8' : 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: currentPage === 0 ? 'not-allowed' : 'pointer'
                                }}
                            >
                                ← Previous
                            </button>
                            <span style={{ padding: '8px 16px', color: '#64748b' }}>
                                Page {currentPage + 1} of {totalPages}
                            </span>
                            <button
                                onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                                disabled={currentPage >= totalPages - 1}
                                style={{
                                    padding: '8px 16px',
                                    backgroundColor: currentPage >= totalPages - 1 ? '#f1f5f9' : '#3b82f6',
                                    color: currentPage >= totalPages - 1 ? '#94a3b8' : 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: currentPage >= totalPages - 1 ? 'not-allowed' : 'pointer'
                                }}
                            >
                                Next →
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* User Detail & Edit Modal */}
            {selectedUser && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        padding: '40px',
                        maxWidth: '600px',
                        width: '90%',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ margin: 0, fontSize: '24px', color: '#1e293b' }}>
                                {isEditing ? 'Edit User' : 'User Details'}
                            </h2>
                            <button
                                onClick={() => { setSelectedUser(null); setIsEditing(false); }}
                                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#64748b' }}
                            >
                                ×
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>First Name</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={editForm.firstName}
                                        onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                                        style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                    />
                                ) : (
                                    <div style={{ fontWeight: '600', color: '#1e293b' }}>{selectedUser.firstName}</div>
                                )}
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Last Name</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={editForm.lastName}
                                        onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                                        style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                    />
                                ) : (
                                    <div style={{ fontWeight: '600', color: '#1e293b' }}>{selectedUser.lastName}</div>
                                )}
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Email Address</label>
                                <div style={{ color: '#475569' }}>{selectedUser.email}</div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Phone Number</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={editForm.phoneNumber}
                                        onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                                        style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                    />
                                ) : (
                                    <div style={{ fontWeight: '600', color: '#1e293b' }}>{selectedUser.phoneNumber || 'N/A'}</div>
                                )}
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Role</label>
                                {isEditing ? (
                                    <select
                                        value={editForm.role}
                                        onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                        style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                    >
                                        <option value="STUDENT">STUDENT</option>
                                        <option value="MODERATOR">MODERATOR</option>
                                        <option value="ADMIN">ADMIN</option>
                                    </select>
                                ) : (
                                    <span style={{
                                        padding: '4px 12px',
                                        backgroundColor: getRoleBadgeColor(selectedUser.role) + '20',
                                        color: getRoleBadgeColor(selectedUser.role),
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        fontWeight: '600'
                                    }}>
                                        {selectedUser.role}
                                    </span>
                                )}
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Department</label>
                                {isEditing ? (
                                    <select
                                        value={editForm.departmentId}
                                        onChange={(e) => setEditForm({ ...editForm, departmentId: e.target.value })}
                                        style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                    >
                                        <option value="">None / External</option>
                                        {departments.map(dept => (
                                            <option key={dept.id} value={dept.id}>{dept.name}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <div style={{ fontWeight: '600', color: '#1e293b' }}>
                                        {selectedUser.departmentName || 'N/A'}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '24px' }}>
                            <div>
                                {!isEditing && (
                                    <button
                                        onClick={() => handleDeleteUser(selectedUser.id)}
                                        style={{ padding: '12px 24px', backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
                                    >
                                        🗑 Delete User
                                    </button>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                {isEditing ? (
                                    <>
                                        <button
                                            onClick={() => setIsEditing(false)}
                                            style={{ padding: '12px 24px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleUpdateUser}
                                            style={{ padding: '12px 24px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
                                        >
                                            Save Changes
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => { setSelectedUser(null); }}
                                            style={{ padding: '12px 24px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}
                                        >
                                            Close
                                        </button>
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            style={{ padding: '12px 24px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
                                        >
                                            Edit Details
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Status Toggle for Admins */}
                        {!isEditing && (
                            <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #f1f5f9' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', color: '#0f172a' }}>Account Status</h3>
                                        <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                                            {selectedUser.isActive
                                                ? "User has full access to the platform."
                                                : "User is currently frozen and cannot log in."}
                                        </p>
                                    </div>
                                    <button
                                        onClick={async () => {
                                            if (window.confirm(`Are you sure you want to ${selectedUser.isActive ? 'freeze' : 'activate'} this user?`)) {
                                                try {
                                                    setLoading(true);
                                                    const updatedStatus = !selectedUser.isActive;
                                                    await ApiService.put(`/users/${selectedUser.id}`, { isActive: updatedStatus });
                                                    alert(`User ${updatedStatus ? 'activated' : 'frozen'} successfully`);
                                                    setSelectedUser({ ...selectedUser, isActive: updatedStatus });
                                                    fetchUsers();
                                                } catch (error) {
                                                    console.error('Failed to update status:', error);
                                                    alert(error.message || 'Failed to update status');
                                                } finally {
                                                    setLoading(false);
                                                }
                                            }
                                        }}
                                        style={{
                                            padding: '8px 16px',
                                            backgroundColor: selectedUser.isActive ? '#fee2e2' : '#dcfce7',
                                            color: selectedUser.isActive ? '#991b1b' : '#166534',
                                            border: '1px solid',
                                            borderColor: selectedUser.isActive ? '#fecaca' : '#bbf7d0',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                            fontSize: '14px'
                                        }}
                                    >
                                        {selectedUser.isActive ? '❄ Freeze Account' : '✓ Unfreeze Account'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Bulk Upload Modal */}
            {showAddModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        padding: '40px',
                        maxWidth: '600px',
                        width: '90%',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ margin: 0, fontSize: '24px', color: '#1e293b' }}>Bulk Upload Students</h2>
                            <button
                                onClick={() => setShowAddModal(false)}
                                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#64748b' }}
                            >
                                ×
                            </button>
                        </div>

                        <p style={{ color: '#64748b', marginBottom: '24px' }}>
                            Upload a <strong>CSV</strong> or <strong>Excel (.xlsx, .xls)</strong> file containing student details to import them in bulk.
                        </p>

                        <div style={{ marginBottom: '24px' }}>
                            <button
                                onClick={downloadTemplate}
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: '#10b981',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                📥 Download Spreadsheet Template
                            </button>
                            <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>
                                * The template is in CSV format, which can be opened and edited directly in Microsoft Excel.
                            </p>
                        </div>

                        {uploadError && (
                            <div style={{
                                padding: '12px',
                                backgroundColor: '#fee2e2',
                                color: '#dc2626',
                                borderRadius: '8px',
                                marginBottom: '20px',
                                fontSize: '14px',
                                border: '1px solid #fecaca'
                            }}>
                                ⚠️ {uploadError}
                            </div>
                        )}

                        <div style={{
                            border: '2px dashed #e2e8f0',
                            borderRadius: '12px',
                            padding: '40px 20px',
                            textAlign: 'center',
                            backgroundColor: '#f8fafc',
                            marginBottom: '24px',
                            cursor: 'pointer'
                        }}>
                            <input
                                type="file"
                                id="studentFile"
                                accept=".csv,.xlsx,.xls"
                                onChange={handleFileUpload}
                                style={{ display: 'none' }}
                            />
                            <label htmlFor="studentFile" style={{ cursor: 'pointer' }}>
                                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
                                <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                                    {uploadFile ? uploadFile.name : 'Click to select or drag and drop'}
                                </div>
                                <div style={{ fontSize: '12px', color: '#64748b' }}>
                                    CSV or Excel files only
                                </div>
                            </label>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setShowAddModal(false)}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: 'white',
                                    color: '#475569',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUploadStudents}
                                disabled={isUploading || !uploadFile}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: (isUploading || !uploadFile) ? '#94a3b8' : '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: (isUploading || !uploadFile) ? 'not-allowed' : 'pointer',
                                    fontWeight: '600',
                                    boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.5)'
                                }}
                            >
                                {isUploading ? 'Uploading...' : 'Start Import'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Manual Add User Modal */}
            {showManualAddModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        padding: '40px',
                        maxWidth: '700px',
                        width: '90%',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ margin: 0, fontSize: '24px', color: '#1e293b' }}>Add New Moderator/Admin</h2>
                            <button
                                onClick={() => setShowManualAddModal(false)}
                                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#64748b' }}
                            >
                                ×
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', color: '#475569', marginBottom: '6px' }}>First Name*</label>
                                <input
                                    type="text"
                                    value={manualAddForm.firstName}
                                    onChange={(e) => setManualAddForm({ ...manualAddForm, firstName: e.target.value })}
                                    placeholder="John"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', color: '#475569', marginBottom: '6px' }}>Last Name*</label>
                                <input
                                    type="text"
                                    value={manualAddForm.lastName}
                                    onChange={(e) => setManualAddForm({ ...manualAddForm, lastName: e.target.value })}
                                    placeholder="Doe"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                />
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '13px', color: '#475569', marginBottom: '6px' }}>Email Address*</label>
                                <input
                                    type="email"
                                    value={manualAddForm.email}
                                    onChange={(e) => setManualAddForm({ ...manualAddForm, email: e.target.value })}
                                    placeholder="john.doe@college.edu"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                />
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '13px', color: '#475569', marginBottom: '6px' }}>Password*</label>
                                <input
                                    type="password"
                                    value={manualAddForm.password}
                                    onChange={(e) => setManualAddForm({ ...manualAddForm, password: e.target.value })}
                                    placeholder="Set a default password"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', color: '#475569', marginBottom: '6px' }}>Role*</label>
                                <select
                                    value={manualAddForm.role}
                                    onChange={(e) => setManualAddForm({ ...manualAddForm, role: e.target.value })}
                                    style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                >
                                    <option value="MODERATOR">Moderator</option>
                                    <option value="ADMIN">Admin</option>
                                    <option value="STUDENT">Student (Manual Add)</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', color: '#475569', marginBottom: '6px' }}>Phone Number</label>
                                <input
                                    type="text"
                                    value={manualAddForm.phoneNumber}
                                    onChange={(e) => setManualAddForm({ ...manualAddForm, phoneNumber: e.target.value })}
                                    placeholder="9876543210"
                                    style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                />
                            </div>

                            <div style={{ gridColumn: 'span 2', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                <label style={{ display: 'block', fontWeight: '600', fontSize: '14px', color: '#1e293b', marginBottom: '12px' }}>Department Assignment</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Select Existing Department</label>
                                        <select
                                            value={manualAddForm.departmentId}
                                            onChange={(e) => setManualAddForm({ ...manualAddForm, departmentId: e.target.value, departmentName: '' })}
                                            style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                        >
                                            <option value="">-- Choose Department --</option>
                                            {departments.map(dept => (
                                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: '12px', fontWeight: '500' }}>- OR -</div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Enter New Department Name</label>
                                        <input
                                            type="text"
                                            value={manualAddForm.departmentName}
                                            onChange={(e) => setManualAddForm({ ...manualAddForm, departmentName: e.target.value, departmentId: '' })}
                                            placeholder="e.g. Mechanical Engineering"
                                            style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                        />
                                        <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: '#3b82f6' }}>
                                            * New departments will be automatically created in the system.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: '24px' }}>
                            <button
                                onClick={() => setShowManualAddModal(false)}
                                style={{ padding: '12px 24px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddManualUser}
                                disabled={!manualAddForm.firstName || !manualAddForm.lastName || !manualAddForm.email || !manualAddForm.password}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: (!manualAddForm.firstName || !manualAddForm.lastName || !manualAddForm.email || !manualAddForm.password) ? '#94a3b8' : '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Create User
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;
