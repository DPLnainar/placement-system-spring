import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Target, Shield, Rocket, Search, Filter,
  CheckCircle, XCircle, Layout, List, MoreVertical,
  CheckSquare, Square, ChevronRight, FileText, Download,
  ArrowUpRight, Clock, MapPin, Mail, Phone, Briefcase,
  TrendingUp, Activity
} from 'lucide-react';
import { authService } from '../services/authService';
import ApiService from '../services/ApiService';
import { useAuthStore } from '../store/useStore';
import SplitViewModal from '../components/moderator/SplitViewModal';

const ModeratorDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [activeJob, setActiveJob] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('split'); // 'split' or 'kanban'
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedApps, setSelectedApps] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);

  const navigate = useNavigate();
  const { logout: storeLogout } = useAuthStore();
  const user = JSON.parse(localStorage.getItem('user_data') || '{}');

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (selectedApp?.studentId) {
      fetchResume(selectedApp.studentId);
    } else {
      setResumeUrl(null);
    }
  }, [selectedApp]);

  const fetchResume = async (studentId) => {
    try {
      setResumeLoading(true);
      const res = await authService.getStudentResumes(studentId);
      if (res && res.length > 0) {
        // Sort by verified first, then latest
        const sorted = [...res].sort((a, b) => (b.isVerified === a.isVerified) ? 0 : b.isVerified ? 1 : -1);
        const target = sorted[0];

        // If the URL is just a path, construct full URL (assuming standard MinIO/S3 pattern if not full)
        // But optimally backend returns a usable URL.
        let url = target.storageUrl;
        if (url && !url.startsWith('http')) {
          // Fallback to local MinIO if needed, but really backend should handle this.
          // For now, assume it's valid or relative to API base if it starts with /
          if (url.startsWith('/')) {
            url = `${ApiService.baseURL}${url}`;
          }
        }
        setResumeUrl(url);
      } else {
        setResumeUrl(null);
      }
    } catch (err) {
      console.warn("Failed to fetch resume artifact", err);
      setResumeUrl(null);
    } finally {
      setResumeLoading(false);
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch Analytics & Stats
      const [analyticsRes, jobsRes, appsRes] = await Promise.all([
        ApiService.get('/analytics/placements').catch(() => ({})),
        ApiService.get('/jobs/active?size=1').catch(() => ({ totalElements: 0 })),
        ApiService.get('/applications?size=100').catch(() => ({ content: [] }))
      ]);

      const pendingApps = (appsRes?.content || appsRes || []).filter(app =>
        app && (app.status === 'PENDING' || app.status === 'APPLIED')
      );

      setStats({
        totalStudents: analyticsRes?.totalStudents ?? 0,
        placedStudents: analyticsRes?.placedStudents ?? 0,
        pendingReviews: pendingApps.length,
        activeJobs: jobsRes?.totalElements ?? jobsRes?.length ?? 0,
      });

      setApplications(pendingApps);
      if (pendingApps.length > 0) setSelectedApp(pendingApps[0]);

    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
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

  const toggleSelectAll = () => {
    if (selectedApps.size === applications.length) {
      setSelectedApps(new Set());
    } else {
      setSelectedApps(new Set(applications.map(app => app.id)));
    }
  };

  const toggleSelectApp = (id) => {
    const newSelected = new Set(selectedApps);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedApps(newSelected);
  };

  const handleBulkAction = async (status) => {
    const ids = Array.from(selectedApps);
    if (ids.length === 0) return;

    if (!confirm(`Are you sure you want to ${status.toLowerCase()} ${ids.length} applications?`)) return;

    try {
      await Promise.all(ids.map(id =>
        ApiService.patch(`/applications/${id}/status`, null, {
          params: { status, remarks: `Bulk processed by Moderator (${status})` }
        })
      ));

      setApplications(prev => prev.filter(app => !selectedApps.has(app.id)));
      setSelectedApps(new Set());
      setSelectedApp(null);
      alert(`Successfully ${status.toLowerCase()}ed ${ids.length} applications.`);
    } catch (e) {
      alert('Failed during bulk action: ' + (e.response?.data?.message || e.message));
    }
  };

  const filteredApps = applications.filter(app =>
    (app.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (filterDept === 'All' || app.department === filterDept)
  );

  return (
    <div className="min-h-screen bg-softgray-50 flex flex-col font-inter">
      {/* Top Header */}
      <header className="h-16 bg-white border-b border-softgray-200 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="bg-sage-600 p-2 rounded-lg">
            <Shield className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-softgray-900 tracking-tight">Placement Moderator</h1>
            <p className="text-xs text-softgray-500 font-medium uppercase tracking-wider">{user?.departmentName || 'Main Hub'}</p>
          </div>
        </div>

        <div className="flex-1 max-w-2xl px-8">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-softgray-400 w-4 h-4 group-focus-within:text-sage-600 transition-colors" />
            <input
              type="text"
              placeholder="Quick search by student name, skill, or job ID..."
              className="w-full bg-softgray-50 border border-softgray-200 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-sage-500/20 focus:border-sage-500 transition-all border-dashed"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right mr-2 hidden md:block">
            <p className="text-sm font-semibold text-softgray-900 leading-none">{user?.fullName || 'Moderator User'}</p>
            <p className="text-[10px] text-softgray-500 mt-1 uppercase tracking-widest font-bold">Verification Officer</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-softgray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Stats & Tools Bar */}
      <div className="bg-white border-b border-softgray-200 px-6 py-4 flex flex-wrap items-center justify-between gap-6">
        <div className="flex gap-8 items-center overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sage-50 rounded-lg"><Activity className="w-4 h-4 text-sage-600" /></div>
            <div>
              <p className="text-[10px] text-softgray-500 font-bold uppercase tracking-widest">Job Drives</p>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-sm font-bold text-softgray-900">{activeJob?.title || 'Google SDE'}</span>
                <button
                  onClick={handleBulkExport}
                  title="Export All Resumes"
                  className="p-1.5 bg-sage-100/50 text-sage-600 rounded-lg hover:bg-sage-100 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <div className="w-24 h-1.5 bg-softgray-100 rounded-full overflow-hidden">
                  <div className="bg-sage-500 h-full w-[65%]" />
                </div>
                <span className="text-[10px] font-bold text-sage-600">65% Processed</span>
              </div>
            </div>
          </div>

          <div className="h-10 w-[1px] bg-softgray-100 hidden md:block" />

          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg"><Users className="w-4 h-4 text-blue-600" /></div>
            <div>
              <p className="text-[10px] text-softgray-500 font-bold uppercase tracking-widest">Verification Queue</p>
              <p className="text-sm font-bold text-softgray-900 mt-1">{applications.length} Pending Actions</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-softgray-100 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('split')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'split' ? 'bg-white text-sage-700 shadow-sm' : 'text-softgray-500 hover:text-softgray-700'}`}
          >
            <List className="w-3.5 h-3.5" /> Split Screen
          </button>
          <button
            onClick={() => setViewMode('kanban')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'kanban' ? 'bg-white text-sage-700 shadow-sm' : 'text-softgray-500 hover:text-softgray-700'}`}
          >
            <Layout className="w-3.5 h-3.5" /> Funnel View
          </button>
        </div>
      </div>

      <main className="flex-1 flex overflow-hidden">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm">
            <div className="w-12 h-12 border-4 border-sage-200 border-t-sage-600 rounded-full animate-spin mb-4" />
            <p className="text-sm font-bold text-sage-700 animate-pulse uppercase tracking-[0.2em]">Synchronizing Ops...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="bg-red-50 border border-red-100 p-6 rounded-2xl text-center max-w-md">
              <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-red-900 mb-2">System Sync Error</h3>
              <p className="text-sm text-red-600 mb-6">{error}</p>
              <button onClick={loadDashboardData} className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold text-sm hover:bg-red-700 transition-colors">Retry Connection</button>
            </div>
          </div>
        ) : viewMode === 'split' ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Left Pane - Task Inbox */}
            <div className="w-[450px] border-r border-softgray-200 bg-white flex flex-col relative">
              <div className="p-4 border-b border-softgray-100 bg-softgray-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button onClick={toggleSelectAll} className="p-1 hover:bg-softgray-200 rounded transition-colors">
                    {selectedApps.size === applications.length && applications.length > 0 ? <CheckSquare className="w-5 h-5 text-sage-600" /> : <Square className="w-5 h-5 text-softgray-400" />}
                  </button>
                  <span className="text-xs font-bold text-softgray-500 uppercase tracking-widest">{selectedApps.size > 0 ? `${selectedApps.size} Selected` : 'Select All'}</span>
                </div>
                <button className="p-1.5 hover:bg-softgray-200 rounded-lg text-softgray-400 transition-colors">
                  <Filter className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-softgray-100">
                {filteredApps.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="w-16 h-16 bg-softgray-50 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                      <CheckCircle className="w-8 h-8 text-softgray-300" />
                    </div>
                    <p className="text-sm font-bold text-softgray-400 italic">Inbox Empty - All tasks cleared</p>
                  </div>
                ) : filteredApps.map(app => (
                  <div
                    key={app.id}
                    onClick={() => setSelectedApp(app)}
                    className={`p-4 cursor-pointer transition-all border-l-4 group hover:bg-sage-50/30 ${selectedApp?.id === app.id ? 'bg-sage-50/50 border-sage-600 shadow-sm' : 'border-transparent'}`}
                  >
                    <div className="flex gap-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleSelectApp(app.id); }}
                        className={`mt-1 p-0.5 rounded transition-colors ${selectedApps.has(app.id) ? 'text-sage-600' : 'text-softgray-300'}`}
                      >
                        {selectedApps.has(app.id) ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="text-sm font-bold text-softgray-900 truncate group-hover:text-sage-700 transition-colors">{app.studentName}</h3>
                          <span className="text-[10px] font-bold text-softgray-400 whitespace-nowrap bg-softgray-50 px-2 py-0.5 rounded border border-softgray-100">{app.applicationId || `#${app.id.toString().slice(-4)}`}</span>
                        </div>
                        <p className="text-xs text-softgray-600 flex items-center gap-1.5 font-medium mb-2 uppercase tracking-wide">
                          <Briefcase className="w-3 h-3 opacity-50" /> {app.jobTitle}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                            <span className="text-[10px] font-bold text-yellow-700 uppercase tracking-widest">{app.status}</span>
                          </div>
                          <span className="text-[10px] font-medium text-softgray-400 italic">Recieved 2h ago</span>
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-softgray-300 mt-1 transition-transform ${selectedApp?.id === app.id ? 'translate-x-1 text-sage-600' : ''}`} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Bulk Action Toolbar */}
              {selectedApps.size > 0 && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-softgray-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-6 animate-in slide-in-from-bottom-2 duration-300">
                  <div className="flex items-center gap-2 pr-4 border-r border-softgray-700">
                    <span className="text-xs font-bold text-sage-400">{selectedApps.size}</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-softgray-400">Selected</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleBulkAction('APPROVED')}
                      className="flex items-center gap-2 text-xs font-bold text-sage-400 hover:text-sage-300 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" /> Shortlist
                    </button>
                    <button
                      onClick={() => handleBulkAction('REJECTED')}
                      className="flex items-center gap-2 text-xs font-bold text-red-400 hover:text-red-300 transition-colors ml-4"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                  <button onClick={() => setSelectedApps(new Set())} className="p-1 hover:bg-softgray-800 rounded ml-2">
                    <XCircle className="w-4 h-4 text-softgray-500" />
                  </button>
                </div>
              )}
            </div>

            {/* Right Pane - Detail Preview */}
            <div className="flex-1 bg-softgray-50 overflow-y-auto p-8 relative">
              {!selectedApp ? (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <FileText className="w-24 h-24 text-softgray-300 mb-6 stroke-[1]" />
                  <h2 className="text-xl font-bold text-softgray-800">Select a candidate to preview</h2>
                  <p className="text-sm font-medium text-softgray-500 mt-2 tracking-wide uppercase">Operational insight will appear here</p>
                </div>
              ) : (
                <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                  {/* Candidate Identity Card */}
                  <div className="bg-white rounded-3xl p-8 border border-softgray-200 shadow-xl overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-sage-50 rounded-bl-[100px] -mr-8 -mt-8 -z-1" />
                    <div className="flex gap-8">
                      <div className="w-32 h-32 bg-sage-100 rounded-2xl flex items-center justify-center border-4 border-white shadow-lg overflow-hidden shrink-0">
                        <Users className="w-12 h-12 text-sage-600" />
                      </div>
                      <div className="flex-1 space-y-4">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-3xl font-black text-softgray-900 tracking-tight">{selectedApp.studentName}</h2>
                            <span className="px-3 py-1 bg-sage-50 text-sage-700 border border-sage-100 rounded-full text-[10px] font-black uppercase tracking-widest mt-1">Ready for Review</span>
                          </div>
                          <p className="text-lg font-bold text-softgray-500 flex items-center gap-2">
                            <MapPin className="w-4 h-4" /> {selectedApp.department || 'Computer Science Engineering'}
                          </p>
                        </div>

                        <div className="grid grid-cols-4 gap-4">
                          <div className="bg-softgray-50/50 p-3 rounded-2xl border border-softgray-100">
                            <p className="text-[9px] font-bold text-softgray-400 uppercase tracking-widest mb-1">Status</p>
                            <p className="text-sm font-bold text-yellow-600 truncate">{selectedApp.status}</p>
                          </div>
                          <div className="bg-softgray-50/50 p-3 rounded-2xl border border-softgray-100">
                            <p className="text-[9px] font-bold text-softgray-400 uppercase tracking-widest mb-1">CGPA</p>
                            <p className="text-sm font-bold text-softgray-800 truncate">8.75 / 10</p>
                          </div>
                          <div className="bg-softgray-50/50 p-3 rounded-2xl border border-softgray-100">
                            <p className="text-[9px] font-bold text-softgray-400 uppercase tracking-widest mb-1">Backlogs</p>
                            <p className="text-sm font-bold text-softgray-800 truncate">Zero Status</p>
                          </div>
                          <div className="bg-softgray-50/50 p-3 rounded-2xl border border-softgray-100">
                            <p className="text-[9px] font-bold text-softgray-400 uppercase tracking-widest mb-1">Skills</p>
                            <p className="text-sm font-bold text-softgray-800 truncate">Java, React, SQL</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-8">
                    {/* Profile Insight */}
                    <div className="col-span-12 lg:col-span-5 space-y-8">
                      <div className="bg-white rounded-3xl p-6 border border-softgray-200 shadow-lg">
                        <h3 className="text-xs font-black text-softgray-900 uppercase tracking-[0.2em] mb-6 flex items-center gap-2 pb-4 border-b border-softgray-100 italic">
                          <Activity className="w-4 h-4 text-sage-600" /> Operational Data
                        </h3>
                        <div className="space-y-6">
                          <div className="flex gap-4">
                            <div className="w-10 h-10 bg-softgray-50 rounded-xl flex items-center justify-center shrink-0">
                              <Mail className="w-4 h-4 text-softgray-400" />
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-softgray-400 uppercase tracking-widest">Enterprise Contact</p>
                              <p className="text-sm font-bold text-softgray-800">{selectedApp.studentEmail || 'candidate@university.edu'}</p>
                            </div>
                          </div>
                          <div className="flex gap-4">
                            <div className="w-10 h-10 bg-softgray-50 rounded-xl flex items-center justify-center shrink-0">
                              <Briefcase className="w-4 h-4 text-softgray-400" />
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-softgray-400 uppercase tracking-widest">Active Drive</p>
                              <p className="text-sm font-bold text-softgray-800">{selectedApp.jobTitle} - {selectedApp.companyName}</p>
                            </div>
                          </div>
                          <div className="flex gap-4">
                            <div className="w-10 h-10 bg-softgray-50 rounded-xl flex items-center justify-center shrink-0">
                              <Clock className="w-4 h-4 text-softgray-400" />
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-softgray-400 uppercase tracking-widest">Applied Timeline</p>
                              <p className="text-sm font-bold text-softgray-800">Thursday, Oct 12, 10:45 AM</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-8 grid grid-cols-2 gap-3">
                          <button
                            onClick={() => handleBulkAction('APPROVED')}
                            className="py-3 bg-sage-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-sage-200 hover:bg-sage-700 transition-all flex items-center justify-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" /> Appprove
                          </button>
                          <button
                            onClick={() => handleBulkAction('REJECTED')}
                            className="py-3 bg-white border-2 border-red-100 text-red-600 rounded-2xl font-bold text-sm hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                          >
                            <XCircle className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      </div>

                      <div className="bg-sage-900 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-sage-500 rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity" />
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-4 text-sage-400 italic">Moderator Insight</h3>
                        <p className="text-sm font-medium leading-relaxed opacity-80">This candidate exceeds the required CGPA threshold for the SDE role. Skill match index: <span className="text-sage-400 font-black tracking-tight">94%</span></p>
                        <div className="mt-6 flex items-center gap-3">
                          <div className="flex -space-x-2">
                            {[1, 2, 3].map(i => <div key={i} className="w-6 h-6 rounded-full border border-softgray-800 bg-softgray-700 flex items-center justify-center text-[8px] font-bold">{i}</div>)}
                          </div>
                          <span className="text-[10px] font-bold text-sage-400">3 Other Moderators Reviewed</span>
                        </div>
                      </div>
                    </div>

                    {/* Resume Preview */}
                    <div className="col-span-12 lg:col-span-7 space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[10px] font-black text-softgray-400 uppercase tracking-[0.2em] italic">Resume Artifact Preview</h3>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setShowVerificationModal(true)}
                            className="flex items-center gap-2 text-[10px] font-bold text-sage-600 hover:text-sage-700 uppercase tracking-widest bg-sage-100/50 px-3 py-1.5 rounded-full transition-all"
                          >
                            <Layout className="w-3 h-3" /> Focus Mode
                          </button>
                          {resumeUrl && (
                            <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[10px] font-bold text-softgray-500 hover:text-softgray-700 uppercase tracking-widest bg-softgray-100 px-3 py-1.5 rounded-full transition-all">
                              <Download className="w-3 h-3" /> Fetch Original
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="bg-white border-2 border-softgray-200 rounded-[32px] overflow-hidden shadow-2xl aspect-[3/4] relative">
                        {resumeLoading ? (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-softgray-50">
                            <div className="w-10 h-10 border-4 border-sage-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-sm font-bold text-sage-600 tracking-wide uppercase">Fetching Artifact...</p>
                          </div>
                        ) : resumeUrl ? (
                          <iframe src={resumeUrl} className="w-full h-full border-none" title="Resume Preview" />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-softgray-50 pb-20">
                            <div className="w-20 h-20 bg-white rounded-3xl border border-softgray-200 flex items-center justify-center shadow-lg mb-4">
                              <FileText className="w-10 h-10 text-sage-500" />
                            </div>
                            <p className="text-sm font-bold text-softgray-400 tracking-wide uppercase">No Resume Artifact Found</p>
                            <p className="text-xs text-softgray-300 mt-2">Student has not synced or uploaded a resume yet.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-softgray-50 overflow-x-auto p-8 flex gap-8">
            {['Applied', 'Test Phase', 'Technical Interview', 'HR Review', 'Shortlisted'].map((step, idx) => (
              <div key={idx} className="w-80 shrink-0 flex flex-col gap-4">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-black text-softgray-900 uppercase tracking-widest italic">{step}</h3>
                    <span className="bg-softgray-200 text-softgray-600 px-2 py-0.5 rounded-full text-[10px] font-black">{idx === 0 ? filteredApps.length : 0}</span>
                  </div>
                  <MoreVertical className="w-4 h-4 text-softgray-400" />
                </div>
                <div className="flex-1 bg-softgray-100/50 rounded-2xl border-2 border-dashed border-softgray-200 p-2 space-y-3">
                  {idx === 0 && filteredApps.map(app => (
                    <div key={app.id} className="bg-white p-4 rounded-xl shadow-sm border border-softgray-200 hover:border-sage-300 transition-all cursor-pointer group">
                      <h4 className="text-sm font-bold text-softgray-900 mb-1 group-hover:text-sage-700">{app.studentName}</h4>
                      <p className="text-[10px] font-bold text-softgray-500 uppercase tracking-wide mb-3 truncate">{app.jobTitle}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-softgray-100 rounded-full overflow-hidden">
                          <div className={`h-full bg-sage-500 w-[${20 + idx * 20}%]`} />
                        </div>
                        <span className="text-[9px] font-black text-sage-600">Sync</span>
                      </div>
                    </div>
                  ))}
                  <button className="w-full py-3 text-[10px] font-black text-softgray-400 uppercase tracking-[0.2em] hover:text-softgray-600 transition-colors">
                    + Quick Assign
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer Navigation Hints */}
      <footer className="h-10 bg-white border-t border-softgray-200 flex items-center justify-between px-6 text-[10px] font-black text-softgray-400 uppercase tracking-[0.2em] italic">
        <div className="flex gap-6">
          <span className="flex items-center gap-1.5"><Square className="w-3 h-3" /> Multi-select enabled</span>
          <span className="flex items-center gap-1.5"><ArrowUpRight className="w-3 h-3" /> Command-K for quick actions</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sage-600"><div className="w-1.5 h-1.5 rounded-full bg-sage-500 animate-pulse" /> Live System Connected</div>
          <span>Build v2.1.0-Release</span>
        </div>
      </footer>

      {showVerificationModal && selectedApp && (
        <SplitViewModal
          student={selectedApp}
          onClose={() => setShowVerificationModal(false)}
          onSuccess={() => {
            setShowVerificationModal(false);
            loadDashboardData();
          }}
        />
      )}
    </div>
  );
};

export default ModeratorDashboard;
