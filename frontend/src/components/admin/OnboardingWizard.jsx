import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../services/ApiService';

const OnboardingWizard = ({ onComplete }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [departments, setDepartments] = useState([]);
    const [newDept, setNewDept] = useState({ name: '', code: '', description: '' });
    const [moderators, setModerators] = useState([]);
    const [newModerator, setNewModerator] = useState({ email: '', firstName: '', lastName: '', departmentId: '', phone: '' });
    const [gradingConfig, setGradingConfig] = useState({ gradingSystem: 'CGPA', maxValue: 10.0, passingValue: 5.0 });
    const [uploadFile, setUploadFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Step 1: Add Department
    const handleAddDepartment = async () => {
        if (!newDept.name || !newDept.code) {
            setError('Department name and code are required');
            return;
        }

        try {
            setLoading(true);
            setError('');
            const response = await ApiService.post('/departments', newDept);
            setDepartments([...departments, response]);
            setNewDept({ name: '', code: '', description: '' });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create department');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveDepartment = (index) => {
        setDepartments(departments.filter((_, i) => i !== index));
    };

    // Step 2: Invite Moderator
    const handleInviteModerator = async () => {
        if (!newModerator.email || !newModerator.firstName || !newModerator.departmentId) {
            setError('Email, name, and department are required');
            return;
        }

        try {
            setLoading(true);
            setError('');
            const response = await ApiService.post('/moderators/invite', {
                emails: [newModerator.email],
                departmentId: newModerator.departmentId
            });
            // Since void responses return null after unwrapping, we manually construct the item for UI
            setModerators([...moderators, { ...newModerator, id: 'temp-' + Date.now() }]);
            setNewModerator({ email: '', firstName: '', lastName: '', departmentId: '', phone: '' });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to invite moderator');
        } finally {
            setLoading(false);
        }
    };

    // Step 3: Save Grading Config
    const handleSaveGrading = async () => {
        try {
            setLoading(true);
            setError('');
            await ApiService.post('/settings/bulk', {
                'GRADING_SYSTEM': gradingConfig.gradingSystem,
                'GRADING_MAX_VALUE': gradingConfig.maxValue.toString(),
                'GRADING_PASSING_VALUE': gradingConfig.passingValue.toString()
            });
            setCurrentStep(4);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save grading configuration');
        } finally {
            setLoading(false);
        }
    };

    // Step 4: Upload Students
    const handleFileUpload = (e) => {
        setUploadFile(e.target.files[0]);
    };

    const handleUploadStudents = async () => {
        if (!uploadFile) {
            setError('Please select a file to upload');
            return;
        }

        try {
            setLoading(true);
            setError('');
            const formData = new FormData();
            formData.append('file', uploadFile);

            const response = await ApiService.post('/students/import', formData);

            const stats = response.stats || response;
            alert(`Success! ${stats.successCount || 0} students uploaded. ${stats.failedCount || 0} failed.`);
            onComplete();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to upload students');
        } finally {
            setLoading(false);
        }
    };

    const downloadTemplate = () => {
        // Create a simple CSV template
        const csvContent = "Name,Email,Roll No,Department,CGPA,Backlogs,Gender,DOB\nJohn Doe,john@college.edu,CS001,CSE,8.5,0,MALE,2002-05-15";
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'student_upload_template.csv';
        a.click();
    };

    return (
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
                borderRadius: '12px',
                width: '90%',
                maxWidth: '800px',
                maxHeight: '90vh',
                overflow: 'auto',
                padding: '40px'
            }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', margin: '0 0 10px 0' }}>
                        🎯 Welcome to Placement OS
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '16px' }}>
                        Let's set up your college in 4 simple steps
                    </p>
                </div>

                {/* Progress Bar */}
                <div style={{ marginBottom: '40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        {[1, 2, 3, 4].map(step => (
                            <div key={step} style={{
                                width: '22%',
                                height: '8px',
                                backgroundColor: step <= currentStep ? '#3b82f6' : '#e2e8f0',
                                borderRadius: '4px'
                            }} />
                        ))}
                    </div>
                    <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                        Step {currentStep} of 4
                    </p>
                </div>

                {error && (
                    <div style={{
                        backgroundColor: '#fee2e2',
                        border: '1px solid #fecaca',
                        borderRadius: '8px',
                        padding: '12px',
                        marginBottom: '20px',
                        color: '#dc2626'
                    }}>
                        {error}
                    </div>
                )}

                {/* Step 1: Departments */}
                {currentStep === 1 && (
                    <div>
                        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>
                            📚 Add Departments
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', marginBottom: '20px' }}>
                            <input
                                type="text"
                                placeholder="Department Name *"
                                value={newDept.name}
                                onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                                style={{
                                    padding: '12px',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    fontSize: '14px'
                                }}
                            />
                            <input
                                type="text"
                                placeholder="Code (e.g., CSE) *"
                                value={newDept.code}
                                onChange={(e) => setNewDept({ ...newDept, code: e.target.value.toUpperCase() })}
                                style={{
                                    padding: '12px',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    fontSize: '14px'
                                }}
                            />
                            <button
                                onClick={handleAddDepartment}
                                disabled={loading}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                + Add
                            </button>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <p style={{ fontWeight: '600', marginBottom: '10px' }}>Added Departments:</p>
                            {departments.length === 0 ? (
                                <p style={{ color: '#64748b', fontStyle: 'italic' }}>No departments added yet</p>
                            ) : (
                                departments.map((dept, idx) => (
                                    <div key={idx} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '12px',
                                        backgroundColor: '#f8fafc',
                                        borderRadius: '8px',
                                        marginBottom: '8px'
                                    }}>
                                        <span>{dept.code} - {dept.name}</span>
                                        <button
                                            onClick={() => handleRemoveDepartment(idx)}
                                            style={{
                                                padding: '4px 12px',
                                                backgroundColor: '#ef4444',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <button
                                onClick={() => onComplete()}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#e2e8f0',
                                    color: '#64748b',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Skip for Now
                            </button>
                            <button
                                onClick={() => setCurrentStep(2)}
                                disabled={departments.length === 0}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: departments.length > 0 ? '#3b82f6' : '#cbd5e1',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: departments.length > 0 ? 'pointer' : 'not-allowed',
                                    fontWeight: '600'
                                }}
                            >
                                Next Step →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Moderators */}
                {currentStep === 2 && (
                    <div>
                        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>
                            👥 Invite Faculty Moderators
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                            <input
                                type="email"
                                placeholder="Email *"
                                value={newModerator.email}
                                onChange={(e) => setNewModerator({ ...newModerator, email: e.target.value })}
                                style={{
                                    padding: '12px',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    fontSize: '14px'
                                }}
                            />
                            <input
                                type="text"
                                placeholder="First Name *"
                                value={newModerator.firstName}
                                onChange={(e) => setNewModerator({ ...newModerator, firstName: e.target.value })}
                                style={{
                                    padding: '12px',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    fontSize: '14px'
                                }}
                            />
                            <input
                                type="text"
                                placeholder="Last Name"
                                value={newModerator.lastName}
                                onChange={(e) => setNewModerator({ ...newModerator, lastName: e.target.value })}
                                style={{
                                    padding: '12px',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    fontSize: '14px'
                                }}
                            />
                            <select
                                value={newModerator.departmentId}
                                onChange={(e) => setNewModerator({ ...newModerator, departmentId: e.target.value })}
                                style={{
                                    padding: '12px',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    fontSize: '14px'
                                }}
                            >
                                <option value="">Select Department *</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            onClick={handleInviteModerator}
                            disabled={loading}
                            style={{
                                padding: '12px 24px',
                                backgroundColor: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                marginBottom: '20px',
                                width: '100%'
                            }}
                        >
                            + Invite Moderator
                        </button>

                        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
                            ℹ️ They'll receive login credentials via email
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <button
                                onClick={() => setCurrentStep(1)}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#e2e8f0',
                                    color: '#64748b',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                ← Back
                            </button>
                            <button
                                onClick={() => setCurrentStep(3)}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Next Step →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Grading System */}
                {currentStep === 3 && (
                    <div>
                        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>
                            📊 Configure Grading System
                        </h2>

                        <div style={{ marginBottom: '20px' }}>
                            <p style={{ fontWeight: '600', marginBottom: '10px' }}>Select your grading system:</p>
                            <div style={{ display: 'flex', gap: '20px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                    <input
                                        type="radio"
                                        value="CGPA"
                                        checked={gradingConfig.gradingSystem === 'CGPA'}
                                        onChange={(e) => setGradingConfig({ ...gradingConfig, gradingSystem: e.target.value, maxValue: 10.0 })}
                                        style={{ marginRight: '8px' }}
                                    />
                                    CGPA (0-10 scale)
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                    <input
                                        type="radio"
                                        value="PERCENTAGE"
                                        checked={gradingConfig.gradingSystem === 'PERCENTAGE'}
                                        onChange={(e) => setGradingConfig({ ...gradingConfig, gradingSystem: e.target.value, maxValue: 100.0 })}
                                        style={{ marginRight: '8px' }}
                                    />
                                    Percentage (0-100 scale)
                                </label>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Maximum Value:</label>
                                <input
                                    type="number"
                                    value={gradingConfig.maxValue}
                                    onChange={(e) => setGradingConfig({ ...gradingConfig, maxValue: parseFloat(e.target.value) })}
                                    style={{
                                        padding: '12px',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        width: '100%'
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Passing Value:</label>
                                <input
                                    type="number"
                                    value={gradingConfig.passingValue}
                                    onChange={(e) => setGradingConfig({ ...gradingConfig, passingValue: parseFloat(e.target.value) })}
                                    style={{
                                        padding: '12px',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        width: '100%'
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <button
                                onClick={() => setCurrentStep(2)}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#e2e8f0',
                                    color: '#64748b',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                ← Back
                            </button>
                            <button
                                onClick={handleSaveGrading}
                                disabled={loading}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Next Step →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 4: Upload Students */}
                {currentStep === 4 && (
                    <div>
                        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>
                            📤 Upload Student Data
                        </h2>

                        <button
                            onClick={downloadTemplate}
                            style={{
                                padding: '12px 24px',
                                backgroundColor: '#10b981',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                marginBottom: '20px',
                                fontWeight: '600'
                            }}
                        >
                            📥 Download Excel Template
                        </button>

                        <div style={{
                            border: '2px dashed #cbd5e1',
                            borderRadius: '8px',
                            padding: '40px',
                            textAlign: 'center',
                            marginBottom: '20px',
                            backgroundColor: '#f8fafc'
                        }}>
                            <input
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={handleFileUpload}
                                style={{ marginBottom: '10px' }}
                            />
                            <p style={{ color: '#64748b', fontSize: '14px' }}>
                                {uploadFile ? `Selected: ${uploadFile.name}` : 'Drag & drop Excel file here or click to browse'}
                            </p>
                        </div>

                        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
                            Required columns: Name, Email, Roll No, Department, CGPA, Backlogs, Gender, DOB
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <button
                                onClick={() => setCurrentStep(3)}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#e2e8f0',
                                    color: '#64748b',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                ← Back
                            </button>
                            <button
                                onClick={handleUploadStudents}
                                disabled={loading || !uploadFile}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: uploadFile ? '#3b82f6' : '#cbd5e1',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: uploadFile ? 'pointer' : 'not-allowed',
                                    fontWeight: '600'
                                }}
                            >
                                {loading ? 'Uploading...' : 'Complete Setup ✓'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OnboardingWizard;
