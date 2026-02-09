import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../services/ApiService';
import AdminHeader from '../../components/AdminHeader';

const JobManagement = () => {
    const [jobs, setJobs] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [newJob, setNewJob] = useState({
        companyName: '',
        role: '',
        ctc: '',
        stipend: '',
        internshipDuration: '',
        jobDescription: '',
        applicationDeadline: '',
        jobCategory: 'FULLTIME',
        logoS3Url: '',
        minCgpa: 6.0,
        minTenthPercentage: 60,
        minTwelfthPercentage: 60,
        maxBacklogs: 0,
        allowedDeptIds: [],
        manualDepartments: [],
        requiredSkills: [],
        hiringWorkflow: [
            { round: 1, name: 'Online Assessment', description: 'Technical MCQs and Coding' },
            { round: 2, name: 'Technical Interview', description: 'Face to face technical discussion' },
            { round: 3, name: 'HR Interview', description: 'Cultural fitment and salary discussion' }
        ],
        openings: 10,
        eligibleGraduationYear: new Date().getFullYear()
    });
    const [manualDeptInput, setManualDeptInput] = useState('');
    const [skillInput, setSkillInput] = useState('');
    const [companies, setCompanies] = useState([]);
    const [eligibleCount, setEligibleCount] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        fetchJobs();
        fetchDepartments();
        fetchCompanies();
    }, []);

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get('/jobs');
            const jobsData = Array.isArray(response) ? response : (response?.content || []);
            setJobs(jobsData);
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCompanies = async () => {
        try {
            const response = await ApiService.get('/companies');
            setCompanies(response || []);
        } catch (error) {
            console.error('Failed to fetch companies:', error);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await ApiService.get('/departments');
            setDepartments(response || []);
        } catch (error) {
            console.error('Failed to fetch departments:', error);
        }
    };

    const calculateEligibleStudents = async () => {
        try {
            const response = await ApiService.post('/jobs/calculate-eligible', {
                minCgpa: newJob.minCgpa,
                maxBacklogs: newJob.maxBacklogs,
                allowedDeptIds: newJob.allowedDeptIds,
                eligibleGraduationYear: newJob.eligibleGraduationYear
            });
            setEligibleCount(response.count || 0);
        } catch (error) {
            console.error('Failed to calculate eligible students:', error);
        }
    };

    useEffect(() => {
        if (currentStep === 2) {
            calculateEligibleStudents();
        }
    }, [newJob.minCgpa, newJob.maxBacklogs, newJob.allowedDeptIds, newJob.eligibleGraduationYear, currentStep]);

    const handleCreateJob = async () => {
        try {
            const payload = {
                ...newJob,
                hiringWorkflow: JSON.stringify(newJob.hiringWorkflow),
                departmentWiseCriteria: JSON.stringify({}), // Placeholder for now
            };
            await ApiService.post('/jobs', payload);
            alert('Placement drive created successfully!');
            setShowCreateModal(false);
            setCurrentStep(1);
            setNewJob({
                companyName: '',
                role: '',
                ctc: '',
                stipend: '',
                internshipDuration: '',
                jobDescription: '',
                applicationDeadline: '',
                jobCategory: 'FULLTIME',
                logoS3Url: '',
                minCgpa: 6.0,
                minTenthPercentage: 60,
                minTwelfthPercentage: 60,
                maxBacklogs: 0,
                allowedDeptIds: [],
                manualDepartments: [],
                requiredSkills: [],
                hiringWorkflow: [
                    { round: 1, name: 'Online Assessment', description: 'Technical MCQs and Coding' },
                    { round: 2, name: 'Technical Interview', description: 'Face to face technical discussion' },
                    { round: 3, name: 'HR Interview', description: 'Cultural fitment and salary discussion' }
                ],
                openings: 10,
                eligibleGraduationYear: new Date().getFullYear()
            });
            fetchJobs();
        } catch (error) {
            alert('Failed to create job: ' + (error.response?.data?.message || error.message));
        }
    };

    const addManualDept = () => {
        if (manualDeptInput.trim() && !newJob.manualDepartments.includes(manualDeptInput.trim())) {
            setNewJob({
                ...newJob,
                manualDepartments: [...newJob.manualDepartments, manualDeptInput.trim()]
            });
            setManualDeptInput('');
        }
    };

    const removeManualDept = (dept) => {
        setNewJob({
            ...newJob,
            manualDepartments: newJob.manualDepartments.filter(d => d !== dept)
        });
    };

    const addSkill = () => {
        if (skillInput.trim() && !newJob.requiredSkills.includes(skillInput.trim())) {
            setNewJob({
                ...newJob,
                requiredSkills: [...newJob.requiredSkills, skillInput.trim()]
            });
            setSkillInput('');
        }
    };

    const removeSkill = (skill) => {
        setNewJob({
            ...newJob,
            requiredSkills: newJob.requiredSkills.filter(s => s !== skill)
        });
    };

    const updateWorkflowRound = (index, field, value) => {
        const updatedWorkflow = [...newJob.hiringWorkflow];
        updatedWorkflow[index][field] = value;
        setNewJob({ ...newJob, hiringWorkflow: updatedWorkflow });
    };

    const addWorkflowRound = () => {
        setNewJob({
            ...newJob,
            hiringWorkflow: [
                ...newJob.hiringWorkflow,
                { round: newJob.hiringWorkflow.length + 1, name: '', description: '' }
            ]
        });
    };

    const getCategoryColor = (category) => {
        switch (category) {
            case 'FULLTIME': return '#3b82f6';
            case 'INTERN': return '#10b981';
            case 'INTERN_FULLTIME': return '#8b5cf6';
            default: return '#94a3b8';
        }
    };

    const formatCategory = (category) => {
        switch (category) {
            case 'FULLTIME': return 'Full-time';
            case 'INTERN': return 'Internship';
            case 'INTERN_FULLTIME': return 'Intern + FTE';
            default: return category;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE': return '#10b981';
            case 'CLOSED': return '#ef4444';
            case 'DRAFT': return '#64748b';
            default: return '#64748b';
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
            <AdminHeader title="Job Management" />

            <div style={{ padding: '30px 40px' }}>
                {/* Actions & Filters Header */}
                <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
                            Create and manage placement drives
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
                            onClick={() => setShowCreateModal(true)}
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
                            + Create Drive
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '24px' }}>
                    {[
                        { label: 'Total Drives', value: jobs.length, color: '#3b82f6', icon: '💼' },
                        { label: 'Active', value: jobs.filter(j => j.status === 'ACTIVE').length, color: '#10b981', icon: '✅' },
                        { label: 'Closed', value: jobs.filter(j => j.status === 'CLOSED').length, color: '#ef4444', icon: '🔒' },
                        { label: 'Draft', value: jobs.filter(j => j.status === 'DRAFT').length, color: '#64748b', icon: '📝' }
                    ].map((stat, idx) => (
                        <div key={idx} style={{
                            backgroundColor: 'white',
                            borderRadius: '12px',
                            padding: '20px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                        }}>
                            <div style={{ fontSize: '24px', marginBottom: '8px' }}>{stat.icon}</div>
                            <div style={{ fontSize: '28px', fontWeight: 'bold', color: stat.color, marginBottom: '4px' }}>
                                {stat.value}
                            </div>
                            <div style={{ fontSize: '14px', color: '#64748b' }}>{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Jobs Grid */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
                        Loading jobs...
                    </div>
                ) : jobs.length === 0 ? (
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        padding: '60px',
                        textAlign: 'center',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                        <h3 style={{ color: '#1e293b', marginBottom: '8px' }}>No placement drives yet</h3>
                        <p style={{ color: '#64748b', marginBottom: '24px' }}>Create your first drive to get started</p>
                        <button
                            onClick={() => setShowCreateModal(true)}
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
                            + Create Drive
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
                        {jobs.map(job => (
                            <div key={job.id} style={{
                                backgroundColor: 'white',
                                borderRadius: '12px',
                                padding: '24px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <span style={{
                                            padding: '4px 12px',
                                            backgroundColor: getCategoryColor(job.jobCategory) + '20',
                                            color: getCategoryColor(job.jobCategory),
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}>
                                            {formatCategory(job.jobCategory)}
                                        </span>
                                        <span style={{
                                            padding: '4px 12px',
                                            backgroundColor: getStatusColor(job.status) + '20',
                                            color: getStatusColor(job.status),
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}>
                                            {job.status}
                                        </span>
                                    </div>
                                </div>

                                <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
                                    {job.companyName || companies.find(c => c.id === job.companyId)?.name}
                                </h3>
                                <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '16px' }}>
                                    {job.role}
                                </p>

                                <div style={{ marginBottom: '16px' }}>
                                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>
                                        ₹{(job.ctc / 100000).toFixed(1)} LPA
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px', fontSize: '14px' }}>
                                    <div>
                                        <div style={{ color: '#64748b' }}>CTC</div>
                                        <div style={{ fontWeight: '600', color: '#1e293b' }}>₹{(job.ctc / 100000).toFixed(1)} LPA</div>
                                    </div>
                                    {job.stipend ? (
                                        <div>
                                            <div style={{ color: '#64748b' }}>Stipend</div>
                                            <div style={{ fontWeight: '600', color: '#1e293b' }}>₹{job.stipend}/mo</div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div style={{ color: '#64748b' }}>Openings</div>
                                            <div style={{ fontWeight: '600', color: '#1e293b' }}>{job.openings}</div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px' }}>
                                    📅 Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                                </div>

                                <button
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        backgroundColor: '#f1f5f9',
                                        color: '#475569',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '600'
                                    }}
                                >
                                    View Details →
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Job Modal */}
            {showCreateModal && (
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
                        maxWidth: '700px',
                        maxHeight: '90vh',
                        overflow: 'auto',
                        padding: '40px'
                    }}>
                        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
                            Create Placement Drive
                        </h2>

                        {/* Progress */}
                        <div style={{ marginBottom: '30px' }}>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                <div style={{
                                    flex: 1,
                                    height: '6px',
                                    backgroundColor: currentStep >= 1 ? '#3b82f6' : '#e2e8f0',
                                    borderRadius: '3px'
                                }} />
                                <div style={{
                                    flex: 1,
                                    height: '6px',
                                    backgroundColor: currentStep >= 2 ? '#3b82f6' : '#e2e8f0',
                                    borderRadius: '3px'
                                }} />
                                <div style={{
                                    flex: 1,
                                    height: '6px',
                                    backgroundColor: currentStep >= 3 ? '#3b82f6' : '#e2e8f0',
                                    borderRadius: '3px'
                                }} />
                            </div>
                            <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                                Step {currentStep} of 3
                            </p>
                        </div>

                        {/* Step 1: Job Details */}
                        {currentStep === 1 && (
                            <div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Company *</label>
                                        <input
                                            type="text"
                                            value={newJob.companyName}
                                            onChange={(e) => setNewJob({ ...newJob, companyName: e.target.value })}
                                            placeholder="Enter Company Name"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Job Role *</label>
                                        <input
                                            type="text"
                                            value={newJob.role}
                                            onChange={(e) => setNewJob({ ...newJob, role: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Category *</label>
                                        <select
                                            value={newJob.jobCategory}
                                            onChange={(e) => setNewJob({ ...newJob, jobCategory: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        >
                                            <option value="FULLTIME">Full-time</option>
                                            <option value="INTERN">Internship</option>
                                            <option value="INTERN_FULLTIME">Intern + FTE</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>CTC (₹) *</label>
                                        <input
                                            type="number"
                                            value={newJob.ctc}
                                            onChange={(e) => setNewJob({ ...newJob, ctc: e.target.value })}
                                            placeholder="e.g., 1200000"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Openings *</label>
                                        <input
                                            type="number"
                                            value={newJob.openings}
                                            onChange={(e) => setNewJob({ ...newJob, openings: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                </div>

                                {newJob.jobCategory.includes('INTERN') && (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Stipend (₹/mo) *</label>
                                            <input
                                                type="number"
                                                value={newJob.stipend}
                                                onChange={(e) => setNewJob({ ...newJob, stipend: e.target.value })}
                                                placeholder="e.g., 30000"
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: '8px',
                                                    fontSize: '14px'
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Duration *</label>
                                            <input
                                                type="text"
                                                value={newJob.internshipDuration}
                                                onChange={(e) => setNewJob({ ...newJob, internshipDuration: e.target.value })}
                                                placeholder="e.g., 6 Months"
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: '8px',
                                                    fontSize: '14px'
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Application Deadline *</label>
                                        <input
                                            type="date"
                                            value={newJob.applicationDeadline}
                                            onChange={(e) => setNewJob({ ...newJob, applicationDeadline: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Location</label>
                                        <input
                                            type="text"
                                            value={newJob.location}
                                            onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                                            placeholder="e.g., Remote, Mumbai"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Job Description</label>
                                    <textarea
                                        value={newJob.jobDescription}
                                        onChange={(e) => setNewJob({ ...newJob, jobDescription: e.target.value })}
                                        rows="4"
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '8px',
                                            fontSize: '14px',
                                            fontFamily: 'inherit'
                                        }}
                                    />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <button
                                        onClick={() => setShowCreateModal(false)}
                                        style={{
                                            padding: '12px 24px',
                                            backgroundColor: '#e2e8f0',
                                            color: '#64748b',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => setCurrentStep(2)}
                                        disabled={!newJob.companyName || !newJob.role || !newJob.ctc}
                                        style={{
                                            padding: '12px 24px',
                                            backgroundColor: newJob.companyName && newJob.role && newJob.ctc ? '#3b82f6' : '#cbd5e1',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: newJob.companyName && newJob.role && newJob.ctc ? 'pointer' : 'not-allowed',
                                            fontWeight: '600'
                                        }}
                                    >
                                        Next: Workflow & Skills →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Workflow & Skills */}
                        {currentStep === 2 && (
                            <div>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600' }}>Hiring Workflow</label>
                                    {newJob.hiringWorkflow.map((round, idx) => (
                                        <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'flex-start' }}>
                                            <div style={{ padding: '10px', backgroundColor: '#f1f5f9', borderRadius: '50%', width: '35px', height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>
                                                {round.round}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <input
                                                    type="text"
                                                    value={round.name}
                                                    onChange={(e) => updateWorkflowRound(idx, 'name', e.target.value)}
                                                    placeholder="Round Name (e.g., Technical Interview)"
                                                    style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', marginBottom: '5px' }}
                                                />
                                                <input
                                                    type="text"
                                                    value={round.description}
                                                    onChange={(e) => updateWorkflowRound(idx, 'description', e.target.value)}
                                                    placeholder="Brief description"
                                                    style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', color: '#64748b' }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        onClick={addWorkflowRound}
                                        style={{ padding: '8px 16px', backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '8px', color: '#3b82f6', fontSize: '13px', cursor: 'pointer', marginTop: '10px' }}
                                    >
                                        + Add Round
                                    </button>
                                </div>

                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600' }}>Required Skills</label>
                                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                        <input
                                            type="text"
                                            value={skillInput}
                                            onChange={(e) => setSkillInput(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                                            placeholder="Add skill (e.g., React, Java)"
                                            style={{ flex: 1, padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                                        />
                                        <button onClick={addSkill} style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Add</button>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {newJob.requiredSkills.map(skill => (
                                            <span key={skill} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#eff6ff', color: '#3b82f6', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '500' }}>
                                                {skill}
                                                <button onClick={() => removeSkill(skill)} style={{ marginLeft: '8px', border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}>×</button>
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px' }}>
                                    <button onClick={() => setCurrentStep(1)} style={{ padding: '12px 24px', backgroundColor: '#e2e8f0', color: '#64748b', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>← Back</button>
                                    <button onClick={() => setCurrentStep(3)} style={{ padding: '12px 24px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Next: Eligibility →</button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Eligibility & Departments */}
                        {currentStep === 3 && (
                            <div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Min CGPA</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            value={newJob.minCgpa}
                                            onChange={(e) => setNewJob({ ...newJob, minCgpa: parseFloat(e.target.value) })}
                                            style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Min 10th%</label>
                                        <input
                                            type="number"
                                            value={newJob.minTenthPercentage}
                                            onChange={(e) => setNewJob({ ...newJob, minTenthPercentage: parseFloat(e.target.value) })}
                                            style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Min 12th%</label>
                                        <input
                                            type="number"
                                            value={newJob.minTwelfthPercentage}
                                            onChange={(e) => setNewJob({ ...newJob, minTwelfthPercentage: parseFloat(e.target.value) })}
                                            style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Graduation Year</label>
                                        <input
                                            type="number"
                                            value={newJob.eligibleGraduationYear}
                                            onChange={(e) => setNewJob({ ...newJob, eligibleGraduationYear: parseInt(e.target.value) })}
                                            placeholder="e.g., 2025"
                                            style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600' }}>Allowed Departments</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', maxHeight: '150px', overflowY: 'auto', padding: '10px', border: '1px solid #f1f5f9', borderRadius: '8px' }}>
                                        {departments.map(dept => (
                                            <label key={dept.id} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '14px' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={newJob.allowedDeptIds.includes(dept.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setNewJob({ ...newJob, allowedDeptIds: [...newJob.allowedDeptIds, dept.id] });
                                                        } else {
                                                            setNewJob({ ...newJob, allowedDeptIds: newJob.allowedDeptIds.filter(id => id !== dept.id) });
                                                        }
                                                    }}
                                                    style={{ marginRight: '8px' }}
                                                />
                                                {dept.name}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>Add New Department</label>
                                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                        <input
                                            type="text"
                                            value={manualDeptInput}
                                            onChange={(e) => setManualDeptInput(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && addManualDept()}
                                            placeholder="Enter department name"
                                            style={{ flex: 1, padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                                        />
                                        <button onClick={addManualDept} style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Add</button>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {newJob.manualDepartments.map(dept => (
                                            <span key={dept} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ecfdf5', color: '#059669', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '500' }}>
                                                {dept}
                                                <button onClick={() => removeManualDept(dept)} style={{ marginLeft: '8px', border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}>×</button>
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div style={{
                                    backgroundColor: '#f0f9ff',
                                    border: '1px solid #bae6fd',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    marginBottom: '20px'
                                }}>
                                    <div style={{ fontSize: '14px', color: '#0369a1', marginBottom: '4px' }}>
                                        📊 Estimated Reach
                                    </div>
                                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#0284c7' }}>
                                        {eligibleCount} Students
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
                                        onClick={handleCreateJob}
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
                                        Create Drive ✓
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobManagement;
