import React, { useState, useEffect } from 'react';
import {
    Users, Activity, CheckCircle, Search, TrendingUp,
    ArrowUpRight, Clock, Briefcase, ChevronRight,
    Shield, Bell, Command, Filter, MoreVertical,
    Lock, LogOut, Plus, FileText, BriefcaseIcon,
    Trash2, Mail, Phone, Calendar, CheckSquare, XCircle,
    User, Hash, Zap
} from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/ApiService';
import InterviewService from '../services/InterviewService';
import { useAuthStore } from '../store/useStore';
import VerificationQueue from '../components/moderator/VerificationQueue';
import SplitViewModal from '../components/moderator/SplitViewModal';
import JobCreateModal from '../components/moderator/JobCreateModal';
import StudentProfileModal from '../components/moderator/StudentProfileModal';

const ModeratorCommandCenter = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [activeTab, setActiveTab] = useState('My Students');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalJobs: 0,
        activeJobs: 0,
        deptStudents: 1240 // Default or placeholder if not fetched
    });
    const [students, setStudents] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [profileStatus, setProfileStatus] = useState('All Students');
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [interviews, setInterviews] = useState([]);
    const [invitationFile, setInvitationFile] = useState(null);
    const [parsedStudents, setParsedStudents] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isJobModalOpen, setIsJobModalOpen] = useState(false);
    const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [inviteMode, setInviteMode] = useState('bulk'); // 'bulk' or 'individual'
    const [individualFormData, setIndividualFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        rollNumber: ''
    });

    const navigate = useNavigate();
    const { logout: storeLogout, user: currentUser } = useAuthStore();
    const userRole = JSON.parse(localStorage.getItem('user_data') || '{}');

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        loadInitialData();
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (activeTab === 'My Students') fetchStudents();
        if (activeTab === 'Job Postings') fetchJobs();
        if (activeTab === 'Applications') fetchApplications();
        if (activeTab === 'Interviews') fetchInterviews();
    }, [activeTab, searchTerm, profileStatus]);

    const loadInitialData = async () => {
        try {
            setLoading(true);
            const [analyticsRes, jobsRes] = await Promise.all([
                ApiService.get('/analytics/department').catch(() => ({})),
                ApiService.get('/jobs/active?size=1').catch(() => ({ totalElements: 0 }))
            ]);

            const statsData = analyticsRes?.data || analyticsRes || {};

            setStats({
                totalJobs: statsData.totalJobs || 0,
                activeJobs: statsData.activeJobs || 0,
                deptStudents: statsData.totalStudents || 0
            });
        } catch (error) {
            console.error('Failed to load analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchInterviews = async () => {
        try {
            const res = await InterviewService.getCalendarInterviews(
                new Date().toISOString(),
                new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
            );
            setInterviews(res || []);
        } catch (error) {
            console.error('Failed to fetch interviews', error);
        }
    };

    const fetchStudents = async () => {
        try {
            let endpoint = `/students/profiles/my-department?size=20`;
            if (searchTerm) endpoint = `/students/profiles?query=${searchTerm}&size=20`;
            const response = await ApiService.get(endpoint);
            setStudents(response?.content || []);
        } catch (error) {
            console.error('Failed to fetch students:', error);
        }
    };

    const fetchJobs = async () => {
        try {
            const response = await ApiService.get('/jobs/active?size=10');
            setJobs(response?.content || []);
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        }
    };

    const fetchApplications = async () => {
        try {
            const response = await ApiService.get('/applications?size=50');
            setApplications(response?.content || []);
        } catch (error) {
            console.error('Failed to fetch applications:', error);
        }
    };

    const handleLogout = () => {
        storeLogout();
        navigate('/login');
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setInvitationFile(file);
        setIsProcessing(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const response = await ApiService.post('/students/profiles/bulk-invite/upload', formData);
            setParsedStudents(response || []);
        } catch (error) {
            console.error('Failed to parse file:', error);
            alert('Failed to parse file: ' + error.message);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSendInvitations = async () => {
        if (parsedStudents.length === 0) return;

        setIsProcessing(true);
        try {
            await ApiService.post('/students/profiles/bulk-invite/process', {
                students: parsedStudents
            });
            alert(`Successfully sent invitations to ${parsedStudents.length} students!`);
            setParsedStudents([]);
            setInvitationFile(null);
            setActiveTab('My Students');
        } catch (error) {
            console.error('Failed to send invitations:', error);
            alert('Failed to send invitations: ' + error.message);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleJobCreated = () => {
        fetchJobs();
    };

    const handleStudentClick = (student) => {
        setSelectedStudent(student);
        setIsStudentModalOpen(true);
    };

    const handleStudentUpdated = () => {
        fetchStudents();
    };

    const handleIndividualInvite = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        try {
            await ApiService.post('/students/profiles/bulk-invite/process', {
                students: [individualFormData]
            });
            alert('Student invitation sent successfully!');
            setIndividualFormData({ firstName: '', lastName: '', email: '', rollNumber: '' });
            fetchStudents();
        } catch (error) {
            console.error('Failed to send invitation:', error);
            alert('Invitation failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setIsProcessing(false);
        }
    };

    const tabs = [
        { name: 'Job Postings', icon: <BriefcaseIcon className="w-4 h-4" /> },
        { name: 'My Students', icon: <Users className="w-4 h-4" /> },
        { name: 'Invite Students', icon: <Plus className="w-4 h-4" /> },
        { name: 'Verification Queue', icon: <CheckCircle className="w-4 h-4" /> },
        { name: 'Applications', icon: <FileText className="w-4 h-4" />, badge: applications.filter(a => a.status === 'PENDING').length.toString() },
        { name: 'Interviews', icon: <Calendar className="w-4 h-4" />, badge: interviews.length.toString() },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-6 lg:p-10 font-inter text-indigo-950">
            {/* Premium Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 px-4">
                <div>
                    <h1 className="text-2xl font-black tracking-tight flex items-center gap-3">
                        Moderator Dashboard
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                    </h1>
                    <p className="text-xs font-bold opacity-40 uppercase tracking-widest mt-1 italic">
                        Logged in as {userRole?.fullName || 'Niruban'} • {userRole?.departmentName || 'ECE'} Dept
                    </p>
                </div>

                <div className="flex items-center gap-3 mt-6 md:mt-0">
                    <button className="flex items-center gap-2 px-5 py-2.5 glass-card rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/90 transition-all shadow-sm">
                        <Lock className="w-3.5 h-3.5" /> Change Password
                    </button>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-5 py-2.5 glass-card rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition-all shadow-sm border-red-100"
                    >
                        <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                </div>
            </header>

            {/* Top 3 Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {[
                    { label: 'Total Jobs', value: stats.totalJobs, icon: <BriefcaseIcon className="w-5 h-5 text-indigo-500" /> },
                    { label: 'Active Jobs', value: stats.activeJobs, icon: <Activity className="w-5 h-5 text-emerald-500" /> },
                    { label: 'Department Students', value: stats.deptStudents, icon: <Users className="w-5 h-5 text-blue-500" /> },
                ].map((stat, idx) => (
                    <div key={idx} className="glass-card p-8 rounded-3xl flex items-center justify-between group hover:scale-[1.02] transition-all bg-white shadow-sm border border-slate-100">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-3">{stat.label}</p>
                            <h3 className="text-4xl font-black tracking-tighter">{stat.value}</h3>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-xl group-hover:rotate-12 transition-transform shadow-inner border border-white">
                            {stat.icon}
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-slate-200 pb-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.name}
                        onClick={() => setActiveTab(tab.name)}
                        className={`relative px-6 py-4 text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 whitespace-nowrap
                            ${activeTab === tab.name ? 'text-indigo-950' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        {tab.icon}
                        {tab.name}
                        {tab.badge !== '0' && tab.badge && (
                            <span className="bg-indigo-600 text-white text-[9px] px-1.5 py-0.5 rounded-md ml-1 italic font-black shadow-lg shadow-indigo-200">{tab.badge}</span>
                        )}
                        {activeTab === tab.name && (
                            <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-indigo-950 rounded-full" />
                        )}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="glass-card rounded-[32px] p-8 min-h-[600px] relative overflow-hidden bg-white shadow-sm border border-slate-100">
                {activeTab === 'My Students' && renderStudentsTab()}
                {activeTab === 'Job Postings' && renderJobsTab()}
                {activeTab === 'Verification Queue' && <VerificationQueue />}
                {activeTab === 'Applications' && renderApplicationsTab()}
                {activeTab === 'Invite Students' && renderInviteTab()}
                {activeTab === 'Interviews' && renderInterviewsTab()}
            </div>

            <footer className="mt-12 mb-6 flex flex-col md:flex-row items-center justify-between opacity-30 px-6 italic">
                <p className="text-[9px] font-black uppercase tracking-[0.3em]">System OS.v2.41_release-candidate</p>
                <div className="flex gap-8 mt-4 md:mt-0">
                    <span className="text-[9px] font-black uppercase tracking-widest cursor-pointer hover:opacity-100 transition-opacity">Cloud Services Active</span>
                    <span className="text-[9px] font-black uppercase tracking-widest cursor-pointer hover:opacity-100 transition-opacity">Security Protocol TLS 1.3</span>
                </div>
            </footer>

            <JobCreateModal
                isOpen={isJobModalOpen}
                onClose={() => setIsJobModalOpen(false)}
                onSuccess={handleJobCreated}
            />

            <StudentProfileModal
                student={selectedStudent}
                isOpen={isStudentModalOpen}
                onClose={() => setIsStudentModalOpen(false)}
                onSuccess={handleStudentUpdated}
            />
        </div>
    );

    function renderStudentsTab() {
        return (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-xl font-black tracking-tight">Department Residents</h2>
                        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">Manage student lifecycle and compliance</p>
                    </div>
                    <button
                        onClick={() => setActiveTab('Invite Students')}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-950 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-indigo-950/20"
                    >
                        <Plus className="w-4 h-4" /> Add Student Account
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30" />
                        <input
                            type="text"
                            placeholder="Search by name, roll, or ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-950/10 transition-all"
                        />
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1 glass-card rounded-2xl px-4 py-3 flex items-center justify-between border border-slate-100 bg-white">
                            <span className="text-[10px] font-black opacity-30 uppercase tracking-widest italic">Sync Status</span>
                            <select
                                value={profileStatus}
                                onChange={(e) => setProfileStatus(e.target.value)}
                                className="bg-transparent text-[10px] font-black focus:outline-none cursor-pointer uppercase"
                            >
                                <option>All Students</option>
                                <option>Verified</option>
                                <option>Pending</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-slate-100">
                            <tr>
                                <th className="py-4 text-[9px] font-black uppercase tracking-widest opacity-40 italic">Artifact Source</th>
                                <th className="py-4 text-[9px] font-black uppercase tracking-widest opacity-40 italic">Academic Index</th>
                                <th className="py-4 text-[9px] font-black uppercase tracking-widest opacity-40 italic">Compliance</th>
                                <th className="py-4 text-[9px] font-black uppercase tracking-widest opacity-40 italic text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {students.map((s) => (
                                <tr
                                    key={s.id}
                                    onClick={() => handleStudentClick(s)}
                                    className="group hover:bg-slate-50/50 transition-all cursor-pointer"
                                >
                                    <td className="py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 bg-indigo-950 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-lg shadow-indigo-900/20">
                                                {s.firstName?.[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black italic">{s.firstName} {s.lastName}</p>
                                                <p className="text-[10px] font-bold opacity-30 tracking-tight">{s.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-black italic">{s.rollNumber || '21BIT001'}</span>
                                            <span className="text-[9px] font-bold opacity-40 uppercase tracking-widest">GPA: {s.cgpa || '8.50'}</span>
                                        </div>
                                    </td>
                                    <td className="py-5">
                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${s.verificationStatus === 'VERIFIED' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                            {s.verificationStatus || 'PENDING'}
                                        </span>
                                    </td>
                                    <td className="py-5 text-right">
                                        <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-300 hover:text-indigo-600 transition-all">
                                            <MoreVertical className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {students.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="py-20 text-center opacity-30 italic text-sm font-black uppercase tracking-widest">
                                        No active records in registry
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    function renderJobsTab() {
        return (
            <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black tracking-tight">Active Recruitment Drives</h2>
                        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">Real-time job board oversight</p>
                    </div>
                    <button
                        onClick={() => setIsJobModalOpen(true)}
                        className="flex items-center gap-2 px-8 py-3 bg-indigo-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-950/20 hover:scale-105 transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        Create Recruitment Drive
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {jobs.map((job) => (
                        <div key={job.id} className="bg-slate-50/50 border border-slate-100 rounded-[28px] p-6 hover:scale-[1.02] transition-all group cursor-pointer relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-3xl -mr-12 -mt-12" />
                            <div className="flex justify-between items-start mb-6">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-200 border border-slate-50 group-hover:rotate-6 transition-transform">
                                    <BriefcaseIcon className="w-6 h-6 text-indigo-500" />
                                </div>
                                <Badge variant="outline" className="text-[9px] font-black px-3 py-1 border-slate-200">{job.type || 'FULL-TIME'}</Badge>
                            </div>
                            <h3 className="text-sm font-black italic mb-1">{job.title}</h3>
                            <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-4">{job.companyName}</p>

                            <div className="space-y-3 pt-4 border-t border-slate-200/50 mt-4">
                                <div className="flex items-center justify-between text-[9px] font-black opacity-40 uppercase tracking-widest italic">
                                    <span>CTC Package</span>
                                    <span className="text-indigo-950 opacity-100">{job.salaryRange || '₹ 12 Lpa'}</span>
                                </div>
                                <div className="flex items-center justify-between text-[9px] font-black opacity-40 uppercase tracking-widest italic">
                                    <span>Deadline</span>
                                    <span className="text-indigo-950 opacity-100">24 Oct</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    function renderApplicationsTab() {
        return (
            <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-black tracking-tight">Pending Reviews</h2>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors italic">Bulk Approve</button>
                    </div>
                </div>

                <div className="space-y-3">
                    {applications.map((app) => (
                        <div key={app.id} className="bg-white border border-slate-100 rounded-2xl p-5 flex items-center justify-between hover:bg-slate-50/50 transition-all group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-black text-xs">
                                    {app.studentName?.[0]}
                                </div>
                                <div>
                                    <h4 className="text-xs font-black italic">{app.studentName}</h4>
                                    <p className="text-[10px] font-bold opacity-30 tracking-tight">{app.jobTitle} • {app.companyName}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="hidden md:block text-right">
                                    <p className="text-[9px] font-black opacity-30 uppercase tracking-widest italic">Applied on</p>
                                    <p className="text-[10px] font-bold mt-0.5">2 days ago</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"><CheckSquare className="w-4 h-4" /></button>
                                    <button className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"><XCircle className="w-4 h-4" /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {applications.length === 0 && (
                        <div className="py-20 text-center opacity-30 italic text-sm font-black uppercase tracking-widest border-2 border-dashed border-slate-100 rounded-[32px]">
                            Application queue is clear
                        </div>
                    )}
                </div>
            </div>
        );
    }

    function renderInviteTab() {
        return (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black tracking-tight">Student Deployment</h2>
                        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">
                            Initialize student profiles within your department
                        </p>
                    </div>
                    <div className="flex bg-slate-50 p-1 rounded-2xl border border-slate-100">
                        <button
                            onClick={() => setInviteMode('bulk')}
                            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${inviteMode === 'bulk' ? 'bg-white text-indigo-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            Bulk Import
                        </button>
                        <button
                            onClick={() => setInviteMode('individual')}
                            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${inviteMode === 'individual' ? 'bg-white text-indigo-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            Individual Invite
                        </button>
                    </div>
                </div>

                {inviteMode === 'bulk' ? (
                    parsedStudents.length > 0 ? (
                        <div className="space-y-8">
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">
                                    {parsedStudents.length} Students found in {invitationFile?.name}
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => { setParsedStudents([]); setInvitationFile(null); }}
                                        className="px-6 py-3 glass-card rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all border border-slate-100"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSendInvitations}
                                        disabled={isProcessing}
                                        className="flex items-center gap-2 px-8 py-3 bg-indigo-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-950/20 hover:scale-105 transition-all disabled:opacity-50"
                                    >
                                        {isProcessing ? <Clock className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                                        Send All Invitations
                                    </button>
                                </div>
                            </div>

                            <div className="glass-card rounded-[24px] overflow-hidden border border-slate-100 bg-white">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50/50 border-b border-slate-100">
                                        <tr>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest opacity-40 italic">Student Details</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest opacity-40 italic">Roll Number</th>
                                            <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest opacity-40 italic text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {parsedStudents.map((s, idx) => (
                                            <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-700 font-bold text-xs uppercase">
                                                            {s.firstName?.[0]}
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-black italic">{s.firstName} {s.lastName}</p>
                                                            <p className="text-[9px] font-bold opacity-30">{s.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-xs font-bold italic">{s.rollNumber}</td>
                                                <td className="px-6 py-4 text-right">
                                                    <Badge variant="outline" className="text-[8px] font-black uppercase bg-indigo-50/50 text-indigo-600 border-indigo-100">Ready</Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                            <div className="w-24 h-24 bg-indigo-50 rounded-[40px] flex items-center justify-center mb-8 shadow-inner border border-white">
                                {isProcessing ? <Clock className="w-8 h-8 text-indigo-500 animate-spin" /> : <Plus className="w-8 h-8 text-indigo-500" />}
                            </div>
                            <h2 className="text-2xl font-black tracking-tighter mb-4">Bulk Deployment</h2>
                            <p className="max-w-md text-sm font-medium text-slate-400 mb-10">Upload a CSV or Excel artifact to rapidly initialize multiple student profiles.</p>

                            <div className="w-full max-w-lg p-12 border-2 border-dashed border-slate-200 rounded-[48px] bg-slate-50/50 hover:bg-slate-100/50 transition-all cursor-pointer group relative">
                                <input
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    onChange={handleFileUpload}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    title=""
                                />
                                <div className="flex flex-col items-center">
                                    <Activity className="w-12 h-12 text-slate-200 group-hover:text-indigo-200 transition-colors mb-4" />
                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 italic">Drag Artifact Sample Here</p>
                                    <button className="mt-8 px-8 py-3 bg-indigo-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-900/20 group-hover:scale-105 transition-all">
                                        Initialize Upload
                                    </button>
                                </div>
                            </div>
                            <p className="mt-10 text-[9px] font-black uppercase tracking-widest text-slate-300">Supported formats: .CSV, .XLSX (Max 20MB)</p>
                        </div>
                    )
                ) : (
                    <div className="flex flex-col items-center justify-center h-full py-10 animate-in zoom-in-95 duration-500">
                        <div className="w-full max-w-xl glass-card rounded-[40px] p-10 border border-slate-100 bg-white">
                            <div className="flex items-center gap-4 mb-10">
                                <div className="w-12 h-12 bg-indigo-950 rounded-2xl flex items-center justify-center text-white">
                                    <User className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black italic tracking-tight">Individual Onboarding</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Secure student account initialization</p>
                                </div>
                            </div>

                            <form onSubmit={handleIndividualInvite} className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">First Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={individualFormData.firstName}
                                            onChange={(e) => setIndividualFormData({ ...individualFormData, firstName: e.target.value })}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Student's Preferred First Name"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Last Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={individualFormData.lastName}
                                            onChange={(e) => setIndividualFormData({ ...individualFormData, lastName: e.target.value })}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Student's Family Name"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Official Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <input
                                            type="email"
                                            required
                                            value={individualFormData.email}
                                            onChange={(e) => setIndividualFormData({ ...individualFormData, email: e.target.value })}
                                            className="w-full pl-14 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="university.email@domain.edu"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Academic Roll Number</label>
                                    <div className="relative group">
                                        <Hash className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <input
                                            type="text"
                                            required
                                            value={individualFormData.rollNumber}
                                            onChange={(e) => setIndividualFormData({ ...individualFormData, rollNumber: e.target.value })}
                                            className="w-full pl-14 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Registry ID / Enrollment Number"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isProcessing}
                                    className="w-full mt-6 flex items-center justify-center gap-3 py-5 bg-indigo-950 text-white rounded-[28px] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-indigo-950/20 hover:scale-[1.02] transition-all disabled:opacity-50"
                                >
                                    {isProcessing ? <Clock className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 fill-white" />}
                                    Finalize & Send Invitation
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    function renderInterviewsTab() {
        return (
            <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black tracking-tight">Interview Pipeline</h2>
                        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1 italic">Upcoming rounds for the next 7 days</p>
                    </div>
                    <button
                        onClick={() => navigate('/interviews')}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-indigo-950/20"
                    >
                        <Calendar className="w-4 h-4" /> Full Interview Manager
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {interviews.map((interview) => (
                        <div key={interview.id} className="bg-white border border-slate-100 rounded-[28px] p-6 hover:shadow-xl hover:shadow-indigo-900/5 transition-all group relative overflow-hidden border-l-4 border-l-indigo-500">
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-3 bg-slate-50 rounded-2xl text-indigo-600">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <span className="text-[9px] font-black px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full uppercase tracking-widest border border-indigo-100 italic">
                                    {interview.roundType}
                                </span>
                            </div>

                            <h3 className="text-sm font-black italic mb-1">{interview.studentName || 'Student Candidate'}</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                                {interview.jobTitle || 'General Interview'}
                            </p>

                            <div className="space-y-3 pt-4 border-t border-slate-50 mt-4">
                                <div className="flex items-center justify-between text-[9px] font-black opacity-40 uppercase tracking-widest italic">
                                    <span>Time Index</span>
                                    <span className="text-indigo-950 opacity-100">{new Date(interview.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <div className="flex items-center justify-between text-[9px] font-black opacity-40 uppercase tracking-widest italic">
                                    <span>Sync Date</span>
                                    <span className="text-indigo-950 opacity-100">{new Date(interview.scheduledTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                                </div>
                            </div>

                            {interview.meetingLink && (
                                <a
                                    href={interview.meetingLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-6 flex items-center justify-center gap-2 w-full py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-black transition-all"
                                >
                                    Join Entry Point <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>
                            )}
                        </div>
                    ))}
                    {interviews.length === 0 && (
                        <div className="col-span-full py-20 text-center opacity-30 italic text-sm font-black uppercase tracking-widest border-2 border-dashed border-slate-100 rounded-[32px]">
                            No upcoming rounds in queue
                        </div>
                    )}
                </div>
            </div>
        );
    }
};

export default ModeratorCommandCenter;
