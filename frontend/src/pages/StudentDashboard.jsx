import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Briefcase, FileText, Globe, GraduationCap,
  Layout, LogOut, ChevronRight, CheckCircle2,
  AlertCircle, Clock, Award, Code, Building,
  MapPin, DollarSign, ExternalLink, ShieldCheck, ShieldAlert,
  Plus, Trash2, Edit3, X, Download, UploadCloud, FilePlus, Camera,
  Calendar
} from 'lucide-react';
import { authService } from '../services/authService';
import ApiService, { API_BASE_URL } from '../services/ApiService';
import { useAuthStore } from '../store/useStore';
import InterviewService from '../services/InterviewService';

const StudentDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('jobs'); // Default to Available Jobs as per screenshot implication
  const [eligibilityLoading, setEligibilityLoading] = useState({});
  const [eligibilityData, setEligibilityData] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const photoInputRef = useRef(null);

  // Form States
  const [profileForm, setProfileForm] = useState({});

  const [departments, setDepartments] = useState([]);
  const [isNewUser, setIsNewUser] = useState(false);

  const navigate = useNavigate();
  const { logout: storeLogout, user: currentUser } = useAuthStore();

  useEffect(() => {
    loadDashboardData();
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await ApiService.get('/departments');
      setDepartments(res || []);
    } catch (err) {
      console.error('Failed to fetch departments', err);
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const userStr = localStorage.getItem('user_data');
      if (!userStr) throw new Error('User not found. Please login again.');
      const user = JSON.parse(userStr);

      // Fetch Profiles
      try {
        const profileRes = await ApiService.get(`/students/profiles/user/${user.id}`);

        if (!profileRes) {
          console.info("Profile not found (200 OK null) - Triggering New User Flow");
          setProfile(null);
          setIsNewUser(true);
          setProfileForm({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            primaryEmail: user.email || '',
            primaryPhoneNumber: user.phoneNumber || '',
            userId: user.id
          });
          setActiveTab('profile');
          setLoading(false);
          return; // Stop here for new users
        }

        setProfile(profileRes);
        setIsNewUser(false);
        setProfileForm({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          rollNumber: profileRes.rollNumber || '',
          departmentId: profileRes.department?.id || '',
          cgpa: profileRes.cgpa || '',
          activeBacklogs: profileRes.activeBacklogs || 0,
          tenthPercentage: profileRes.tenthPercentage || '',
          tenthSchool: profileRes.tenthSchool || '',
          tenthBoard: profileRes.tenthBoard || '',
          tenthPassingYear: profileRes.tenthPassingYear || '',
          twelfthPercentage: profileRes.twelfthPercentage || '',
          twelfthSchool: profileRes.twelfthSchool || '',
          twelfthBoard: profileRes.twelfthBoard || '',
          twelfthPassingYear: profileRes.twelfthPassingYear || '',
          diplomaPercentage: profileRes.diplomaPercentage || '',
          graduationYear: profileRes.graduationYear || '',
          primaryPhoneNumber: profileRes.primaryPhoneNumber || '',
          secondaryPhoneNumber: profileRes.secondaryPhoneNumber || '',
          institutionEmail: profileRes.institutionEmail || '',
          currentSemester: profileRes.currentSemester || '',
          collegeName: profileRes.collegeName || '',
          diplomaCollege: profileRes.diplomaCollege || '',
          diplomaBranch: profileRes.diplomaBranch || '',
          diplomaYear: profileRes.diplomaYear || '',
          semesterSGPA: profileRes.semesterSGPA || {},
          skills: profileRes.skills || [],
          projects: profileRes.projects ? JSON.parse(profileRes.projects) : [],
          internships: profileRes.internships ? JSON.parse(profileRes.internships) : [],
          extracurricularActivities: profileRes.extracurricularActivities ? JSON.parse(profileRes.extracurricularActivities) : [],
          primaryEmail: profileRes.primaryEmail || '',
          secondaryEmail: profileRes.secondaryEmail || '',
          residentialAddress: profileRes.residentialAddress || '',
          accommodationType: profileRes.accommodationType || 'DAY_SCHOLAR',
          academicEntryType: profileRes.academicEntryType || 'REGULAR'
        });

        // Fetch Jobs only if profile exists
        const jobsRes = await ApiService.get(`/jobs/eligible/${user.id}`);
        setJobs(jobsRes || []);
      } catch (err) {
        if (err.status === 404 || err.response?.status === 404 || err.message.includes('404')) {
          console.warn("Profile not found (404 Fallback) - Triggering New User Flow");
          setProfile(null);
          setIsNewUser(true);
          setProfileForm({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            primaryEmail: user.email || '',
            primaryPhoneNumber: user.phoneNumber || '',
            userId: user.id
          });
          setActiveTab('profile');
          setLoading(false);
          return;
        } else {
          throw err;
        }
      }

      // Fetch Applications
      const appsRes = await ApiService.get('/applications/me');
      setApplications(appsRes?.content || []);

      // Fetch Interviews
      try {
        const interviewRes = await InterviewService.getMyInterviews();
        setInterviews(interviewRes || []);
      } catch (err) {
        console.error('Failed to fetch interviews', err);
      }

    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e?.preventDefault();
    try {
      setIsUpdating(true);
      // Helper to clean numeric fields
      const cleanNum = (val) => (val === '' || val === null || val === undefined) ? null : Number(val);

      const updatePayload = {
        ...profileForm,
        // Sanitize numeric fields specifically to avoid backend parsing errors with empty strings
        tenthPercentage: cleanNum(profileForm.tenthPercentage),
        tenthPassingYear: cleanNum(profileForm.tenthPassingYear),
        twelfthPercentage: cleanNum(profileForm.twelfthPercentage),
        twelfthPassingYear: cleanNum(profileForm.twelfthPassingYear),
        diplomaPercentage: cleanNum(profileForm.diplomaPercentage),
        graduationYear: cleanNum(profileForm.graduationYear),
        currentSemester: cleanNum(profileForm.currentSemester),
        cgpa: cleanNum(profileForm.cgpa),
        activeBacklogs: cleanNum(profileForm.activeBacklogs),
        academicEntryType: profileForm.academicEntryType,
        diplomaYear: cleanNum(profileForm.diplomaYear),

        semesterSGPA: JSON.stringify(Object.entries(profileForm.semesterSGPA || {}).reduce((acc, [sem, val]) => {
          const cleaned = cleanNum(val);
          if (cleaned !== null) acc[sem] = cleaned;
          return acc;
        }, {})),

        internships: JSON.stringify(profileForm.internships),
        extracurricularActivities: JSON.stringify(profileForm.extracurricularActivities),
        projects: JSON.stringify(profileForm.projects)
      };

      if (isNewUser) {
        // Create Profile
        if (!updatePayload.departmentId) throw new Error("Department is required");
        if (!updatePayload.rollNumber) throw new Error("Roll Number is required");

        await ApiService.post('/students/profiles', updatePayload);
        alert('Profile created successfully! Welcome aboard.');
        setIsNewUser(false);
      } else {
        // Update Profile
        await ApiService.put(`/students/profiles/${profile.id}`, updatePayload);
        alert('Profile updated successfully!');
      }

      await loadDashboardData();
    } catch (err) {
      alert((isNewUser ? 'Creation failed: ' : 'Update failed: ') + (err.response?.data?.message || err.message));
    } finally {
      setIsUpdating(false);
    }
  };

  const fetchEligibilityDetail = async (jobId) => {
    if (eligibilityData[jobId]) return;
    try {
      setEligibilityLoading(prev => ({ ...prev, [jobId]: true }));
      const res = await ApiService.get(`/jobs/${jobId}/eligibility-detail/${profile.userId}`);
      setEligibilityData(prev => ({ ...prev, [jobId]: res }));
    } catch (err) {
      console.error('Eligibility fetch failed', err);
    } finally {
      setEligibilityLoading(prev => ({ ...prev, [jobId]: false }));
    }
  };

  const handleApplyJob = async (jobId) => {
    try {
      await ApiService.post(`/applications/apply/${jobId}`);
      alert('Application submitted successfully!');
      loadDashboardData();
    } catch (err) {
      alert('Application failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleRespondToOffer = async (applicationId, status) => {
    if (!confirm(`Are you sure you want to ${status.toLowerCase()} this offer?`)) return;
    try {
      await authService.studentService.respondToOffer(applicationId, status);
      alert(`Offer ${status.toLowerCase()}ed successfully!`);
      loadDashboardData();
    } catch (err) {
      alert('Action failed: ' + (err.response?.data?.message || err.message));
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

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (JPG, PNG, etc.)');
      return;
    }

    try {
      setIsUploadingPhoto(true);
      const formData = new FormData();
      formData.append('file', file);

      const targetUserId = profile?.userId || currentUser?.id;
      if (!targetUserId) throw new Error("User identification failed. Please login again.");

      await ApiService.post(`/students/profiles/${targetUserId}/photo`, formData);
      await loadDashboardData();
      alert('Profile photo updated successfully!');
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const isVerified = profile?.verificationStatus === 'VERIFIED';

  // Calculate missing fields count for the banner
  const requiredFields = ['rollNumber', 'cgpa', 'tenthPercentage', 'twelfthPercentage', 'collegeName', 'currentSemester', 'institutionEmail', 'primaryPhoneNumber'];
  const missingFieldsCount = requiredFields.filter(field => !profileForm[field]).length;
  const isProfileIncomplete = missingFieldsCount > 0;

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
              Welcome, <span className="font-semibold text-gray-700">{currentUser?.firstName} {currentUser?.lastName}</span>
              <span className="text-gray-300">•</span>
              <span>{profile?.collegeName || 'College Not Set'}</span>
              <span className="text-gray-300">•</span>
              <span>{profile?.departmentName || 'Department Not Set'}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center">
              <div
                className="relative group w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center overflow-hidden border-2 border-indigo-100/50 shadow-sm cursor-pointer"
                onClick={() => !isNewUser && photoInputRef.current?.click()}
              >
                {profile?.photoUrl ? (
                  <img
                    src={profile.photoUrl.startsWith('http') ? profile.photoUrl : `${API_BASE_URL}${profile.photoUrl}`}
                    alt="Profile"
                    className="w-full h-full object-cover group-hover:opacity-40 transition-opacity"
                  />
                ) : (
                  <User size={24} className="text-indigo-600 group-hover:opacity-40 transition-opacity" />
                )}

                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10">
                  {isUploadingPhoto ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Camera size={18} className="text-white drop-shadow-md" />
                  )}
                </div>
              </div>
              <input
                type="file"
                ref={photoInputRef}
                onChange={handlePhotoUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 hover:text-red-600 transition-colors flex items-center gap-2 shadow-sm"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8 overflow-x-auto no-scrollbar">
            {[
              { id: 'jobs', label: 'Recommended Jobs', icon: Briefcase },
              { id: 'profile', label: 'My Profile', icon: User },
              { id: 'resume', label: 'Resume Builder', icon: FileText },
              { id: 'applications', label: 'My Applications', icon: Clock, badge: applications.length.toString() },
              { id: 'interviews', label: 'Interviews', icon: Calendar, badge: interviews.length.toString() },
              { id: 'offers', label: 'My Offers', icon: Award },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <tab.icon size={18} />
                {tab.label}
                {tab.badge && tab.badge !== '0' && (
                  <span className="bg-indigo-600 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1 font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">

        {/* Warning Banner */}
        {isProfileIncomplete && (
          <div className="mb-8 bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg shadow-sm flex items-start gap-3">
            <AlertCircle className="text-amber-500 mt-0.5 flex-shrink-0" size={20} />
            <div>
              <h3 className="text-sm font-bold text-amber-800">Complete Your Profile to Apply for Jobs</h3>
              <p className="text-sm text-amber-700 mt-1">
                You need to complete your profile before you can apply for jobs. Missing <span className="font-bold">{missingFieldsCount}</span> required field(s).
              </p>
              <button
                onClick={() => setActiveTab('profile')}
                className="text-amber-900 text-sm font-bold underline mt-2 hover:text-amber-950"
              >
                Complete Profile Now →
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Views */}
        <div className="space-y-6">
          {activeTab === 'jobs' && (
            <JobsView
              jobs={jobs}
              handleApply={handleApplyJob}
              isProfileIncomplete={isProfileIncomplete}
              navigate={navigate}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              form={profileForm}
              setForm={setProfileForm}
              isVerified={isVerified}
              handleUpdate={handleUpdateProfile}
              isUpdating={isUpdating}
              userId={profile?.userId || currentUser?.id}
              profileData={profileForm}
              isUploadingPhoto={isUploadingPhoto}
              photoInputRef={photoInputRef}
              departments={departments}
              isNewUser={isNewUser}
            />
          )}

          {activeTab === 'resume' && (
            <ResumeBuilderView
              form={profileForm}
              setForm={setProfileForm}
              userId={profile?.userId || currentUser?.id}
              isNewUser={isNewUser}
            />
          )}

          {activeTab === 'applications' && <ApplicationsView applications={applications} handleRespond={handleRespondToOffer} />}

          {activeTab === 'interviews' && <InterviewsView interviews={interviews} />}

          {activeTab === 'offers' && <OffersView applications={applications} handleRespond={handleRespondToOffer} />}
        </div>
      </main>
    </div>
  );
};

/* --- SUB-VIEWS --- */

function JobsView({ jobs, handleApply, isProfileIncomplete, navigate }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Recommended for You</h2>
        <button
          onClick={() => navigate('/jobs')}
          className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
        >
          View All Jobs <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobs.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-white rounded-xl border border-gray-200 shadow-sm">
            <Briefcase size={40} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Recommended Jobs Yet</h3>
            <p className="text-gray-500">Complete your profile or check "View All Jobs" for more.</p>
          </div>
        ) : (
          jobs.map(job => (
            <div key={job.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">
                ELIGIBLE
              </div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{job.role || job.title}</h3>
                  <p className="text-sm font-medium text-gray-500 flex items-center gap-1 mt-1">
                    <Building size={14} /> {job.company || job.companyName}
                  </p>
                </div>
                <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide mt-2">
                  {job.type || 'Full Time'}
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-2"><DollarSign size={16} /> CTC</span>
                  <span className="font-semibold text-gray-900">₹{job.ctc} LPA</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-2"><MapPin size={16} /> Location</span>
                  <span className="font-medium text-gray-900">{job.location || 'Multiple'}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                {isProfileIncomplete ? (
                  <button disabled className="w-full py-2.5 bg-gray-100 text-gray-400 rounded-lg text-sm font-semibold cursor-not-allowed">
                    Complete Profile to Apply
                  </button>
                ) : (
                  <button
                    onClick={() => handleApply(job.id)}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    Apply Now <ExternalLink size={14} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ProfileView({ form, setForm, isVerified, handleUpdate, isUpdating, userId, profileData, isUploadingPhoto, photoInputRef, departments, isNewUser }) {
  const [activeSubTab, setActiveSubTab] = useState('personal'); // Default to personal for new users

  useEffect(() => {
    if (isNewUser) setActiveSubTab('personal');
  }, [isNewUser]);

  const subTabs = [
    { id: 'personal', label: 'Personal Information' },
    { id: 'academic', label: 'Academic Details' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'internships', label: 'Internships' },
    { id: 'extracurricular', label: 'Extracurricular' },
    { id: 'resume', label: 'My Resume' },
  ];

  /* InputField moved outside to prevent focus loss */

  return (
    <div className="max-w-6xl mx-auto pb-10">
      {/* Sub Navigation */}
      <div className="flex border-b border-gray-200 mb-8 overflow-x-auto no-scrollbar">
        {subTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${activeSubTab === tab.id
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleUpdate}>
        {/* Content Area */}
        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm min-h-[500px]">

          {/* Profile Quick Info & Picture Header */}
          <div className="flex flex-col md:flex-row items-center gap-8 pb-8 mb-8 border-b border-gray-100">
            <div
              className={`relative group w-32 h-32 rounded-3xl bg-indigo-50 flex items-center justify-center overflow-hidden border-4 border-white shadow-xl ${isNewUser ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}
              onClick={() => !isNewUser && photoInputRef.current?.click()}
              title={isNewUser ? "Please create your profile first to upload a photo" : "Click to upload photo"}
            >
              {form.photoUrl ? (
                <img
                  src={form.photoUrl.startsWith('http') ? form.photoUrl : `${API_BASE_URL}${form.photoUrl}`}
                  alt="Profile"
                  className="w-full h-full object-cover group-hover:opacity-40 transition-opacity"
                />
              ) : (
                <User size={64} className="text-indigo-600 group-hover:opacity-40 transition-opacity" />
              )}

              <div className={`absolute inset-0 flex items-center justify-center transition-opacity bg-black/20 ${isNewUser ? 'opacity-100 cursor-not-allowed' : 'opacity-0 group-hover:opacity-100'}`}>
                {isUploadingPhoto ? (
                  <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : isNewUser ? (
                  <div className="flex flex-col items-center gap-1 text-white p-2 text-center">
                    <ShieldAlert size={28} className="drop-shadow-md text-amber-300" />
                    <span className="text-[10px] font-bold leading-tight uppercase tracking-tighter">Locked</span>
                  </div>
                ) : (
                  <Camera size={40} className="text-white drop-shadow-md" />
                )}
              </div>
            </div>

            <div className="text-center md:text-left flex-1">
              <h2 className="text-2xl font-black text-gray-900">{form.firstName} {form.lastName}</h2>
              <p className="text-gray-500 font-medium flex items-center justify-center md:justify-start gap-2 mt-1">
                <GraduationCap size={18} /> {form.rollNumber || (isNewUser ? 'Set Roll Number below' : 'Roll Number Not Set')}
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4">
                {!isNewUser && (
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {isVerified ? 'Verified Profile' : 'Verification Pending'}
                  </span>
                )}
                <button
                  type="button"
                  disabled={isNewUser || isUploadingPhoto}
                  onClick={() => photoInputRef.current?.click()}
                  className={`text-xs font-bold flex items-center gap-1.5 transition-all ${isNewUser ? 'text-gray-400 cursor-not-allowed' : 'text-indigo-600 hover:text-indigo-700'}`}
                >
                  <Camera size={14} /> {isNewUser ? 'Create Profile to Upload Photo' : 'Update Photo'}
                </button>
              </div>
              {isNewUser && (
                <div className="mt-4 p-2 bg-indigo-50 text-indigo-700 text-sm font-bold rounded-lg inline-block">
                  Welcome! Please complete your profile to continue.
                </div>
              )}
            </div>

            {(!isVerified || ['skills', 'projects', 'internships', 'extracurricular', 'resume'].includes(activeSubTab) || isNewUser) && (
              <button
                type="submit"
                disabled={isUpdating}
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
              >
                {isUpdating ? 'Saving...' : (isNewUser ? 'Create Profile' : 'Save Changes')}
              </button>
            )}
          </div>

          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-900">{subTabs.find(t => t.id === activeSubTab)?.label}</h3>
            <p className="text-sm text-gray-500 mt-1">
              Update your details to keep your profile current.
            </p>
          </div>

          {/* ACADEMIC DETAILS */}
          {activeSubTab === 'academic' && (
            <div className="space-y-10 animate-fade-in text-left">
              {/* 10th Standard */}
              <div>
                <h3 className="text-base font-bold text-gray-800 mb-4">10th Standard</h3>
                <div className="space-y-4">
                  <InputField
                    label="Institution Name"
                    name="tenthSchool"
                    placeholder="e.g., ABC High School"
                    locked={isVerified} required
                    form={form} setForm={setForm}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputField
                      label="Percentage / CGPA"
                      name="tenthPercentage"
                      type="number"
                      locked={isVerified} required
                      form={form} setForm={setForm}
                    />
                    <InputField
                      label="Board"
                      name="tenthBoard"
                      placeholder="STATE / CBSE / ICSE"
                      locked={isVerified} required
                      form={form} setForm={setForm}
                    />
                  </div>
                  <div className="w-full md:w-1/2">
                    <InputField
                      label="Year of Passing"
                      name="tenthPassingYear"
                      type="number"
                      placeholder="YYYY"
                      locked={isVerified} required
                      form={form} setForm={setForm}
                    />
                  </div>
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Admission Type Selection */}
              <div className="w-full md:w-1/3">
                <label className="text-sm font-semibold text-gray-700 block mb-1">Admission Type</label>
                <select
                  value={form.academicEntryType || 'REGULAR'}
                  onChange={e => setForm(prev => ({ ...prev, academicEntryType: e.target.value }))}
                  disabled={isVerified}
                  className="w-full p-2.5 border rounded-lg text-sm bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-indigo-500/20 outline-none disabled:bg-gray-50 disabled:text-gray-500"
                >
                  <option value="REGULAR">Regular (10th + 12th)</option>
                  <option value="LATERAL">Lateral Entry (10th + Diploma)</option>
                </select>
              </div>

              {/* 12th Standard - Conditional */}
              {form.academicEntryType === 'REGULAR' && (
                <div className="animate-fade-in">
                  <h3 className="text-base font-bold text-gray-800 mb-4">12th Standard</h3>
                  <div className="space-y-4">
                    <InputField
                      label="Institution Name"
                      name="twelfthSchool"
                      placeholder="e.g., XYZ Junior College"
                      locked={isVerified} required
                      form={form} setForm={setForm}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InputField
                        label="Percentage / CGPA"
                        name="twelfthPercentage"
                        type="number"
                        locked={isVerified} required
                        form={form} setForm={setForm}
                      />
                      <InputField
                        label="Board"
                        name="twelfthBoard"
                        placeholder="STATE / CBSE / ISC"
                        locked={isVerified} required
                        form={form} setForm={setForm}
                      />
                    </div>
                    <div className="w-full md:w-1/2">
                      <InputField
                        label="Year of Passing"
                        name="twelfthPassingYear"
                        type="number"
                        placeholder="YYYY"
                        locked={isVerified} required
                        form={form} setForm={setForm}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Diploma Details - Conditional */}
              {form.academicEntryType === 'LATERAL' && (
                <div className="animate-fade-in">
                  <h3 className="text-base font-bold text-gray-800 mb-4">Diploma Details</h3>
                  <div className="space-y-4">
                    <InputField
                      label="Polytechnic College Name"
                      name="diplomaCollege"
                      placeholder="e.g., Government Polytechnic"
                      locked={isVerified} required
                      form={form} setForm={setForm}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InputField
                        label="Diploma Percentage / CGPA"
                        name="diplomaPercentage"
                        type="number"
                        locked={isVerified} required
                        form={form} setForm={setForm}
                      />
                      <InputField
                        label="Specialization / Branch"
                        name="diplomaBranch"
                        placeholder="e.g., Mechanical Engineering"
                        locked={isVerified} required
                        form={form} setForm={setForm}
                      />
                    </div>
                    <div className="w-full md:w-1/2">
                      <InputField
                        label="Year of Completion"
                        name="diplomaYear"
                        type="number"
                        placeholder="YYYY"
                        locked={isVerified} required
                        form={form} setForm={setForm}
                      />
                    </div>
                  </div>
                </div>
              )}

              <hr className="border-gray-100" />

              {/* Current College */}
              <div>
                <h3 className="text-base font-bold text-gray-800 mb-4">Current College Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <InputField label="College Name" name="collegeName" locked={isVerified} required form={form} setForm={setForm} />
                  <InputField label="Current Semester" name="currentSemester" type="number" locked={isVerified} required form={form} setForm={setForm} />
                </div>
                <div className="grid grid-cols-3 gap-6">
                  <InputField label="Current CGPA" name="cgpa" type="number" locked={isVerified} required form={form} setForm={setForm} />
                  <InputField label="Active Backlogs" name="activeBacklogs" type="number" locked={isVerified} form={form} setForm={setForm} />
                  <InputField label="Graduation Year" name="graduationYear" type="number" locked={isVerified} required form={form} setForm={setForm} />
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Semester-wise SGPA */}
              <div>
                <h3 className="text-base font-bold text-gray-800 mb-4">Semester-wise SGPA</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                    <InputField
                      key={sem}
                      label={`Semester ${sem}`}
                      value={form.semesterSGPA?.[sem] || ''}
                      onChange={e => setForm(prev => ({
                        ...prev,
                        semesterSGPA: {
                          ...(prev.semesterSGPA || {}),
                          [sem]: e.target.value
                        }
                      }))}
                      type="number"
                      placeholder="0.00"
                      locked={isVerified}
                      form={form} setForm={setForm}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PERSONAL INFORMATION */}
          {activeSubTab === 'personal' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="First Name" name="firstName" locked={isVerified} required form={form} setForm={setForm} />
                <InputField label="Last Name" name="lastName" locked={isVerified} required form={form} setForm={setForm} />

                <InputField label="Primary Phone" name="primaryPhoneNumber" placeholder="+91 XXXXX XXXXX" required form={form} setForm={setForm} />
                <InputField label="Secondary Phone" name="secondaryPhoneNumber" placeholder="Optional" form={form} setForm={setForm} />

                <InputField label="Primary Email" name="primaryEmail" type="email" placeholder="personal@example.com" form={form} setForm={setForm} />
                <InputField label="Secondary Email" name="secondaryEmail" type="email" placeholder="Optional" form={form} setForm={setForm} />

                <InputField label="Institution Email" name="institutionEmail" type="email" placeholder="student@college.edu" required form={form} setForm={setForm} />
                <InputField label="Roll Number" name="rollNumber" locked={isVerified} required form={form} setForm={setForm} />

                <div className="col-span-1">
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Department {isNewUser && <span className="text-red-500 text-xs">*</span>}
                  </label>
                  <select
                    value={form.departmentId || ''}
                    onChange={e => setForm(prev => ({ ...prev, departmentId: e.target.value }))}
                    disabled={isVerified}
                    className={`w-full p-2.5 border rounded-lg text-sm bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-indigo-500/20 outline-none
                      ${isVerified ? 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200' : 'bg-white border-gray-300'}
                    `}
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Residential Address</label>
                  <textarea
                    value={form.residentialAddress || ''}
                    onChange={e => setForm(prev => ({ ...prev, residentialAddress: e.target.value }))}
                    className="w-full p-2.5 border rounded-lg text-sm bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                    rows={3}
                  />
                </div>

                <div className="col-span-1">
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Accommodation Type</label>
                  <select
                    value={form.accommodationType || 'DAY_SCHOLAR'}
                    onChange={e => setForm(prev => ({ ...prev, accommodationType: e.target.value }))}
                    className="w-full p-2.5 border rounded-lg text-sm bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  >
                    <option value="DAY_SCHOLAR">Day Scholar</option>
                    <option value="HOSTELLER">Hosteller</option>
                  </select>
                </div>

              </div>
            </div>
          )}

          {/* SKILLS */}
          {activeSubTab === 'skills' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h4 className="font-bold text-gray-800 mb-4">Your Skills</h4>
                <div className="flex flex-wrap gap-2 mb-6">
                  {form.skills && form.skills.length > 0 ? (
                    form.skills.map(skill => (
                      <span key={skill} className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 border border-indigo-100 transition-all hover:bg-indigo-100">
                        {skill}
                        <button type="button" onClick={() => setForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }))} className="text-indigo-400 hover:text-red-500 transition-colors"><X size={14} /></button>
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm italic">No skills added yet. Add some below!</p>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2 max-w-md">
                    <input
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (e.target.value) { setForm(prev => ({ ...prev, skills: [...(prev.skills || []), e.target.value] })); e.target.value = ''; } } }}
                      placeholder="Type skill & press Enter..."
                      className="flex-1 p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-2 uppercase font-semibold tracking-wider">Suggested Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {['Java', 'Python', 'React', 'Spring Boot', 'SQL', 'JavaScript', 'AWS', 'Node.js', 'C++', 'Git'].filter(s => !form.skills?.includes(s)).map(s => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, skills: [...(prev.skills || []), s] }))}
                          className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 px-3 py-1 rounded-full border border-gray-200 transition-colors flex items-center gap-1"
                        >
                          <Plus size={10} /> {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'projects' && <ProjectsSection form={form} setForm={setForm} isVerified={isVerified} />}
          {activeSubTab === 'internships' && <InternshipsSection form={form} setForm={setForm} isVerified={isVerified} />}
          {activeSubTab === 'extracurricular' && <ExtracurricularSection form={form} setForm={setForm} isVerified={isVerified} />}

          {/* RESUME UPLOAD */}
          {activeSubTab === 'resume' && (
            <div className="max-w-3xl mx-auto py-4">
              <ResumeUploadSection form={form} setForm={setForm} userId={userId} isNewUser={isNewUser} />
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

function ResumeUploadSection({ form, setForm, userId, isNewUser }) {
  const [isUploading, setIsUploading] = React.useState(false);
  const fileInputRef = React.useRef(null);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { alert('only .pdf files are allowed'); return; }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      const response = await ApiService.post(`/students/profiles/${userId}/resume`, formData);
      const newUrl = typeof response === 'string' ? response : response?.data || response;
      setForm(prev => ({ ...prev, resumeS3Url: newUrl }));
      alert('Resume uploaded successfully!');
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {isNewUser && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="text-amber-500 mt-0.5 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-bold text-amber-800">Profile Not Created Yet</p>
            <p className="text-xs text-amber-700 mt-1">
              Please save your profile information (Personal & Academic) first.
              The system needs your record to link the resume.
            </p>
          </div>
        </div>
      )}

      <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all group ${isNewUser ? 'bg-gray-50 border-gray-200 opacity-60' : 'border-indigo-100 bg-indigo-50/30 hover:bg-indigo-50 hover:border-indigo-300 cursor-pointer'}`}
        onClick={() => !isNewUser && !isUploading && fileInputRef.current?.click()}>

        {isUploading ? (
          <div className="flex flex-col items-center py-4">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-sm font-medium text-indigo-600">Uploading Resume...</p>
          </div>
        ) : (
          <>
            <UploadCloud size={48} className={`mx-auto mb-4 transition-colors ${isNewUser ? 'text-gray-300' : 'text-indigo-300 group-hover:text-indigo-500'}`} />
            <p className="text-base font-semibold text-gray-900">Upload your Resume</p>
            <p className="text-sm text-gray-500 mt-1 mb-4">Drag and drop or click to browse (PDF only, Max 5MB)</p>

            {!isNewUser && (
              <button
                type="button"
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Select File
              </button>
            )}
          </>
        )}

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleResumeUpload}
          className="hidden"
          accept="application/pdf"
          disabled={isNewUser || isUploading}
        />
      </div>

      {form.resumeS3Url && (
        <div className="p-4 bg-emerald-50 rounded-xl flex items-center justify-between border border-emerald-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-100 rounded-lg text-emerald-600">
              <FileText size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Current Resume.pdf</p>
              <p className="text-xs text-emerald-600 font-medium">Ready for applications</p>
            </div>
          </div>
          <a href={form.resumeS3Url} target="_blank" className="p-2.5 bg-white text-emerald-600 rounded-lg hover:text-emerald-800 hover:bg-emerald-50 border border-emerald-200 transition-colors shadow-sm" title="Download Resume">
            <Download size={20} />
          </a>
        </div>
      )}
    </div>
  );
};

// CareerView removed



function ResumeBuilderView({ form, setForm, userId, isNewUser }) {
  const [loading, setLoading] = React.useState(false);
  const [resumes, setResumes] = React.useState([]);
  const [ssoToken, setSsoToken] = React.useState(null);

  React.useEffect(() => {
    if (!isNewUser) {
      loadResumes();
    }
  }, [isNewUser]);

  const loadResumes = async () => {
    try {
      const res = await authService.studentService.getMyResumes();
      setResumes(res || []);
    } catch (err) {
      console.error("Failed to load resumes", err);
    }
  };

  const handleSync = async () => {
    try {
      setLoading(true);
      await authService.studentService.syncProfileToResume();
      alert("Profile Synced to Resume Builder!");
      loadResumes();
    } catch (err) {
      alert("Sync failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBuilder = async () => {
    try {
      setLoading(true);
      // Get SSO token
      const tokenRes = await authService.studentService.getResumeSSOToken();
      const token = tokenRes.token;

      // Redirect to Reactive Resume with token
      // Assuming Reactive Resume accepts token via query param or local storage init
      // For standard image, we might just redirect to auth page, let's try passing it
      window.open(`http://localhost:3000/auth/sso?token=${token}`, '_blank');

    } catch (err) {
      console.warn("SSO Token fetch failed, opening builder normally", err);
      window.open('http://localhost:3000/auth/login', '_blank');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm min-h-[400px] animate-fade-in text-left">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 text-left">Resume Builder</h2>
              <p className="text-sm text-gray-500 mt-1">Create professional resumes using our integrated builder.</p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={isNewUser || loading}
                onClick={handleSync}
                className={`px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-all flex items-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-700
                  ${(isNewUser || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {loading ? <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div> : <UploadCloud size={18} />}
                Sync Profile Data
              </button>

              <button
                type="button"
                disabled={isNewUser}
                onClick={handleOpenBuilder}
                className={`px-6 py-2.5 rounded-lg text-sm font-bold shadow-md transition-all flex items-center gap-2 ${isNewUser ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-lg'}`}
              >
                <ExternalLink size={18} /> Open Builder
              </button>
            </div>
          </div>

          {isNewUser && (
            <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
              <AlertCircle className="text-amber-500 flex-shrink-0" size={20} />
              <p className="text-sm font-medium text-amber-800">
                Please complete and save your profile first to use the builder.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <h3 className="font-bold text-gray-800">Your Resumes</h3>
              {resumes.length === 0 ? (
                <div className="p-8 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center">
                  <p className="text-gray-500 mb-2">No resumes found.</p>
                  <p className="text-xs text-gray-400">Click "Sync Profile Data" to create your first draft.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {resumes.map(resume => (
                    <div key={resume.id} className="p-4 border border-gray-200 rounded-lg flex justify-between items-center hover:shadow-md transition-shadow">
                      <div>
                        <h4 className="font-bold text-gray-800">{resume.title || 'Untitled Resume'}</h4>
                        <p className="text-xs text-gray-500">Last updated: {resume.updatedAt ? new Date(resume.updatedAt).toLocaleDateString() : 'Just now'}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-bold rounded ${resume.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {resume.isVerified ? 'Verified' : 'Draft'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 bg-indigo-50/50 rounded-xl border border-indigo-100 h-fit">
              <h3 className="text-sm font-bold text-indigo-900 mb-2">Quick Tips</h3>
              <ul className="text-sm text-indigo-800 space-y-2 list-disc list-inside">
                <li>Sync your profile to auto-fill details.</li>
                <li>Use the "Open Builder" to customize layout.</li>
                <li>Export as PDF and upload it back to your profile if needed for specific job applications.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ApplicationsView({ applications }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {applications.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock size={32} className="text-gray-400" />
          </div>
          <h3 className="text-gray-900 font-medium text-lg">No Applications Yet</h3>
          <p className="text-gray-500 mt-2 max-w-sm mx-auto">Start applying to jobs listed in the 'Available Jobs' tab to track your progress here.</p>
        </div>
      ) : (
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
              <th className="p-4">Company</th>
              <th className="p-4">Role</th>
              <th className="p-4">Applied Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {applications.map((app, i) => (
              <tr key={app.id} onClick={() => console.log('View app details', app.id)} className="hover:bg-gray-50 cursor-pointer transition-colors group">
                <td className="p-4 font-bold text-gray-900 group-hover:text-indigo-600">{app.companyName}</td>
                <td className="p-4 text-gray-600 font-medium">{app.jobRole}</td>
                <td className="p-4 text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold 
                     ${app.status === 'ACCEPTED' || app.status === 'SELECTED' ? 'bg-emerald-100 text-emerald-700' :
                      app.status === 'REJECTED' || app.status === 'DECLINED' ? 'bg-red-100 text-red-700' :
                        app.status === 'OFFERED' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                    {app.status}
                  </span>
                </td>
                <td className="p-4">
                  {app.status === 'OFFERED' && (
                    <div className="flex gap-2">
                      <button onClick={(e) => { e.stopPropagation(); handleRespond(app.id, 'ACCEPTED'); }} className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded hover:bg-emerald-700 transition-colors">Accept</button>
                      <button onClick={(e) => { e.stopPropagation(); handleRespond(app.id, 'DECLINED'); }} className="px-3 py-1 bg-white border border-red-300 text-red-600 text-xs font-bold rounded hover:bg-red-50 transition-colors">Decline</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

function OffersView({ applications, handleRespond }) {
  const offers = applications.filter(app => app.status === 'OFFERED' || app.status === 'ACCEPTED');

  return (
    <div className="space-y-6">
      {offers.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Award size={40} className="text-amber-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Offers Yet</h3>
          <p className="text-gray-500 max-w-md mx-auto">Keep applying! Your hard work will pay off soon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {offers.map(offer => (
            <div key={offer.id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
              {offer.status === 'ACCEPTED' && (
                <div className="absolute top-0 right-0 bg-emerald-500 text-white px-8 py-1 rotate-45 translate-x-1/3 translate-y-1/2 text-[10px] font-black uppercase tracking-widest">Selected</div>
              )}

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-black text-gray-900">{offer.jobRole}</h3>
                  <p className="text-sm font-bold text-indigo-600 flex items-center gap-1.5 mt-1">
                    <Building size={16} /> {offer.companyName}
                  </p>
                </div>
                {offer.status === 'OFFERED' ? (
                  <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-amber-200">Action Required</span>
                ) : (
                  <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-200">Offer Accepted</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 my-6">
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Package</p>
                  <p className="text-sm font-bold text-gray-900">₹{offer.ctc || '8.5'} LPA</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Type</p>
                  <p className="text-sm font-bold text-gray-900">{offer.jobType || 'Full Time'}</p>
                </div>
              </div>

              {offer.status === 'OFFERED' && (
                <div className="flex gap-3 mt-2">
                  <button
                    onClick={() => handleRespond(offer.id, 'ACCEPTED')}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={18} /> Accept Offer
                  </button>
                  <button
                    onClick={() => handleRespond(offer.id, 'DECLINED')}
                    className="flex-1 py-3 bg-white border-2 border-red-100 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                  >
                    <X size={18} /> Decline
                  </button>
                </div>
              )}

              {offer.status === 'ACCEPTED' && (
                <div className="mt-2 p-4 bg-emerald-50 rounded-xl flex items-center gap-3 text-emerald-700 border border-emerald-100">
                  <CheckCircle2 size={24} className="shrink-0" />
                  <p className="text-sm font-bold">Congratulations! You have accepted this offer. Other pending applications are being managed per policy.</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InterviewsView({ interviews }) {
  return (
    <div className="space-y-6">
      {interviews.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-400">
            <Calendar size={40} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Interviews Scheduled</h3>
          <p className="text-gray-500 max-w-md mx-auto">Interview invitations will appear here once recruiters shortlist your application.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {interviews.map(interview => (
            <div key={interview.id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all group border-l-4 border-l-indigo-500">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-black text-gray-900">{interview.jobTitle || 'Upcoming Round'}</h3>
                  <p className="text-sm font-bold text-indigo-600 uppercase tracking-wider mt-1">{interview.roundType}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${interview.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {interview.status}
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Clock size={16} className="text-gray-400" />
                  <span className="font-medium text-gray-900">{new Date(interview.scheduledTime).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' })}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Clock size={16} className="text-gray-400 opacity-0" /> {/* Just for alignment */}
                  <span className="text-xs text-gray-400 font-medium">Duration: {interview.durationMinutes} Minutes</span>
                </div>
                {interview.location && (
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <MapPin size={16} className="text-gray-400" />
                    <span className="font-medium">{interview.location}</span>
                  </div>
                )}
              </div>

              {interview.meetingLink && (
                <a
                  href={interview.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                >
                  Join Meeting <ExternalLink size={16} />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectsSection({ form, setForm, isVerified }) {
  const [newProject, setNewProject] = React.useState({ title: '', description: '', technologies: '', link: '' });

  const addProject = () => {
    if (!newProject.title) return;
    setForm(prev => ({ ...prev, projects: [...(prev.projects || []), newProject] }));
    setNewProject({ title: '', description: '', technologies: '', link: '' });
  };

  const removeProject = (index) => {
    setForm(prev => ({ ...prev, projects: prev.projects.filter((_, i) => i !== index) }));
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {(form.projects && form.projects.length > 0) ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {form.projects.map((project, i) => (
            <div key={i} className="p-5 border border-gray-200 rounded-xl relative group hover:shadow-lg hover:border-indigo-200 transition-all bg-white">
              <button
                type="button"
                onClick={() => removeProject(i)}
                className="absolute top-3 right-3 text-gray-300 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition-all"
              >
                <Trash2 size={16} />
              </button>
              <h4 className="font-bold text-lg text-gray-900 mb-1">{project.title}</h4>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{project.description}</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {project.technologies.split(',').map((tech, ti) => (
                  <span key={ti} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100">{tech.trim()}</span>
                ))}
              </div>
              {project.link && (
                <a href={project.link} target="_blank" rel="noreferrer" className="text-xs text-gray-500 flex items-center gap-1 hover:text-indigo-600 font-medium w-fit">
                  <ExternalLink size={14} /> View Project
                </a>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-xl p-10 text-center border border-dashed border-gray-300">
          <p className="text-gray-500">No projects added yet.</p>
        </div>
      )}

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h4 className="font-bold text-gray-800 mb-5 flex items-center gap-2 text-lg">
          <div className="bg-indigo-100 p-1.5 rounded-lg text-indigo-600"><Plus size={18} /></div>
          Add New Project
        </h4>
        <div className="grid grid-cols-1 gap-4">
          <input
            placeholder="Project Title"
            value={newProject.title}
            onChange={e => setNewProject({ ...newProject, title: e.target.value })}
            className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
          />
          <textarea
            placeholder="Description (What did you build?)"
            value={newProject.description}
            onChange={e => setNewProject({ ...newProject, description: e.target.value })}
            className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            rows={3}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              placeholder="Technologies (comma separated e.g. React, Node.js)"
              value={newProject.technologies}
              onChange={e => setNewProject({ ...newProject, technologies: e.target.value })}
              className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
            <input
              placeholder="Project Link (GitHub / Demo)"
              value={newProject.link}
              onChange={e => setNewProject({ ...newProject, link: e.target.value })}
              className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
          <button
            type="button"
            onClick={addProject}
            className="mt-2 bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 w-fit shadow-md hover:shadow-lg transition-all"
          >
            Add Project
          </button>
        </div>
      </div>
    </div>
  );
}

function InternshipsSection({ form, setForm, isVerified }) {
  const [newInternship, setNewInternship] = React.useState({ company: '', role: '', duration: '', description: '' });

  const addInternship = () => {
    if (!newInternship.company) return;
    setForm(prev => ({ ...prev, internships: [...(prev.internships || []), newInternship] }));
    setNewInternship({ company: '', role: '', duration: '', description: '' });
  };

  const removeInternship = (index) => {
    setForm(prev => ({ ...prev, internships: prev.internships.filter((_, i) => i !== index) }));
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-4">
        {(form.internships && form.internships.length > 0) ? (
          form.internships.map((internship, i) => (
            <div key={i} className="p-5 border border-gray-200 rounded-xl relative group hover:shadow-md transition-all bg-white flex flex-col md:flex-row justify-between items-start gap-4">
              <div className="flex-1">
                <h4 className="font-bold text-lg text-gray-900">{internship.role}</h4>
                <p className="text-sm font-semibold text-indigo-600 mb-1">{internship.company}</p>
                <p className="text-xs text-gray-400 mb-2 flex items-center gap-1"><Clock size={12} /> {internship.duration}</p>
                <p className="text-sm text-gray-600">{internship.description}</p>
              </div>
              <button
                type="button"
                onClick={() => removeInternship(i)}
                className="text-gray-300 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition-all self-start md:self-center"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        ) : (
          <div className="bg-gray-50 rounded-xl p-10 text-center border border-dashed border-gray-300">
            <p className="text-gray-500">No internships added yet.</p>
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h4 className="font-bold text-gray-800 mb-5 flex items-center gap-2 text-lg">
          <div className="bg-indigo-100 p-1.5 rounded-lg text-indigo-600"><Plus size={18} /></div>
          Add Internship
        </h4>
        <div className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              placeholder="Company Name"
              value={newInternship.company}
              onChange={e => setNewInternship({ ...newInternship, company: e.target.value })}
              className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
            <input
              placeholder="Role (e.g. SDE Intern)"
              value={newInternship.role}
              onChange={e => setNewInternship({ ...newInternship, role: e.target.value })}
              className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
          <input
            placeholder="Duration (e.g. Jun 2025 - Aug 2025)"
            value={newInternship.duration}
            onChange={e => setNewInternship({ ...newInternship, duration: e.target.value })}
            className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
          />
          <textarea
            placeholder="Description (What did you achieve?)"
            value={newInternship.description}
            onChange={e => setNewInternship({ ...newInternship, description: e.target.value })}
            className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            rows={3}
          />
          <button
            type="button"
            onClick={addInternship}
            className="mt-2 bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 w-fit shadow-md hover:shadow-lg transition-all"
          >
            Add Internship
          </button>
        </div>
      </div>
    </div>
  );
}

function ExtracurricularSection({ form, setForm, isVerified }) {
  const [newActivity, setNewActivity] = React.useState({ activity: '', description: '' });

  const addActivity = () => {
    if (!newActivity.activity) return;
    setForm(prev => ({ ...prev, extracurricularActivities: [...(prev.extracurricularActivities || []), newActivity] }));
    setNewActivity({ activity: '', description: '' });
  };

  const removeActivity = (index) => {
    setForm(prev => ({ ...prev, extracurricularActivities: prev.extracurricularActivities.filter((_, i) => i !== index) }));
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-4">
        {(form.extracurricularActivities && form.extracurricularActivities.length > 0) ? (
          form.extracurricularActivities.map((activity, i) => (
            <div key={i} className="p-5 border border-gray-200 rounded-xl relative group hover:shadow-md transition-all bg-white flex justify-between items-start">
              <div>
                <h4 className="font-bold text-lg text-gray-900">{activity.activity}</h4>
                <p className="text-sm text-gray-600 mt-1 leading-relaxed">{activity.description}</p>
              </div>
              <button
                type="button"
                onClick={() => removeActivity(i)}
                className="text-gray-300 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        ) : (
          <div className="bg-gray-50 rounded-xl p-10 text-center border border-dashed border-gray-300">
            <p className="text-gray-500">No extracurricular activities added yet.</p>
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h4 className="font-bold text-gray-800 mb-5 flex items-center gap-2 text-lg">
          <div className="bg-indigo-100 p-1.5 rounded-lg text-indigo-600"><Plus size={18} /></div>
          Add Activity
        </h4>
        <div className="grid grid-cols-1 gap-4">
          <input
            placeholder="Activity Name (e.g. Hackathon Winner, Volunteer)"
            value={newActivity.activity}
            onChange={e => setNewActivity({ ...newActivity, activity: e.target.value })}
            className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
          />
          <textarea
            placeholder="Description / Details"
            value={newActivity.description}
            onChange={e => setNewActivity({ ...newActivity, description: e.target.value })}
            className="p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            rows={3}
          />
          <button
            type="button"
            onClick={addActivity}
            className="mt-2 bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 w-fit shadow-md hover:shadow-lg transition-all"
          >
            Add Activity
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;

/* --- SHARED SUB-COMPONENTS --- */

const InputField = ({ label, name, type = "text", placeholder, locked, value, onChange, required, className = "", form, setForm }) => (
  <div className={`space-y-1 ${className}`}>
    <label className="text-sm font-semibold text-gray-700 flex items-center justify-between">
      {label}
      {required && <span className="text-red-500 text-xs">*</span>}
    </label>
    <div className="relative">
      <input
        type={type}
        value={value !== undefined ? value : (form[name] || '')}
        disabled={locked}
        onChange={onChange || ((e) => setForm(prev => ({ ...prev, [name]: e.target.value })))}
        placeholder={placeholder}
        className={`w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all
          ${locked ? 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'}
        `}
      />
      {locked && <ShieldCheck size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />}
    </div>
  </div>
);

const StatusItem = ({ label, count, active }) => (
  <div className="flex items-center justify-between p-2 bg-white border border-gray-100 rounded-md shadow-sm">
    <span className="text-xs font-medium text-gray-500">{label}</span>
    <div className="flex items-center gap-1.5">
      {active ? (
        <CheckCircle2 size={12} className="text-emerald-500" />
      ) : count > 0 ? (
        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{count}</span>
      ) : (
        <AlertCircle size={12} className="text-amber-400" />
      )}
    </div>
  </div>
);
