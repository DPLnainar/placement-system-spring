import React, { useState, useEffect } from 'react';
import {
    X, Briefcase, Building, DollarSign, Calendar, Clock,
    List, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft,
    Plus, Trash2, MapPin, Users
} from 'lucide-react';
import ApiService from '../../services/ApiService';
import { Badge } from '../ui/badge';

const JobCreateModal = ({ isOpen, onClose, onSuccess }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [companies, setCompanies] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [newJob, setNewJob] = useState({
        companyName: '',
        role: '',
        ctc: '',
        stipend: '',
        internshipDuration: '',
        jobDescription: '',
        applicationDeadline: '',
        jobCategory: 'FULLTIME',
        minCgpa: 6.0,
        minTenthPercentage: 60,
        minTwelfthPercentage: 60,
        maxBacklogs: 0,
        location: '',
        openings: 10,
        requiredSkills: [],
        hiringWorkflow: [
            { round: 1, name: 'Online Assessment', description: 'Technical MCQs and Coding' },
            { round: 2, name: 'Technical Interview', description: 'Face to face technical discussion' },
            { round: 3, name: 'HR Interview', description: 'Cultural fitment and salary discussion' }
        ]
    });

    const [skillInput, setSkillInput] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchCompanies();
        }
    }, [isOpen]);

    const fetchCompanies = async () => {
        try {
            const response = await ApiService.get('/companies');
            setCompanies(response || []);
        } catch (error) {
            console.error('Failed to fetch companies:', error);
        }
    };

    const handleCreateJob = async () => {
        setIsSubmitting(true);
        try {
            const payload = {
                ...newJob,
                hiringWorkflow: JSON.stringify(newJob.hiringWorkflow),
                departmentWiseCriteria: JSON.stringify({}),
                // Backend will automatically assign moderator's department
                allowedDeptIds: []
            };
            await ApiService.post('/jobs', payload);
            onSuccess();
            onClose();
            // Reset form
            setCurrentStep(1);
        } catch (error) {
            console.error('Failed to create job:', error);
            alert('Failed to create recruitment drive: ' + (error.response?.data?.message || error.message));
        } finally {
            setIsSubmitting(false);
        }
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

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden glass-card bg-white rounded-[40px] shadow-2xl border border-white flex flex-col animate-in zoom-in-95 duration-500">

                {/* Header */}
                <div className="flex items-center justify-between p-8 border-b border-slate-50">
                    <div>
                        <h2 className="text-2xl font-black tracking-tight text-slate-900">Initialize Recruitment Drive</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <Clock className="w-3 h-3 text-indigo-500" />
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Step {currentStep} of 3</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 hover:bg-slate-50 rounded-2xl transition-all"
                    >
                        <X className="w-5 h-5 text-slate-400" />
                    </button>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full bg-slate-50 flex">
                    <div
                        className="h-full bg-indigo-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                        style={{ width: `${(currentStep / 3) * 100}%` }}
                    />
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">

                    {currentStep === 1 && (
                        <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Company Partner</label>
                                    <div className="relative group">
                                        <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <input
                                            type="text"
                                            list="company-list"
                                            value={newJob.companyName}
                                            onChange={(e) => setNewJob({ ...newJob, companyName: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Ex: Google Cloud"
                                        />
                                        <datalist id="company-list">
                                            {companies.map(c => <option key={c.id} value={c.name} />)}
                                        </datalist>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Job Designation</label>
                                    <div className="relative group">
                                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <input
                                            type="text"
                                            value={newJob.role}
                                            onChange={(e) => setNewJob({ ...newJob, role: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Ex: Software Development Engineer"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Category</label>
                                    <select
                                        value={newJob.jobCategory}
                                        onChange={(e) => setNewJob({ ...newJob, jobCategory: e.target.value })}
                                        className="w-full px-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
                                    >
                                        <option value="FULLTIME">Full-time</option>
                                        <option value="INTERN">Internship</option>
                                        <option value="INTERN_FULLTIME">Intern + FTE</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">CTC (INR)</label>
                                    <div className="relative group">
                                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <input
                                            type="number"
                                            value={newJob.ctc}
                                            onChange={(e) => setNewJob({ ...newJob, ctc: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Ex: 1200000"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Total Openings</label>
                                    <div className="relative group">
                                        <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <input
                                            type="number"
                                            value={newJob.openings}
                                            onChange={(e) => setNewJob({ ...newJob, openings: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="10"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Application Deadline</label>
                                    <div className="relative group">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <input
                                            type="date"
                                            value={newJob.applicationDeadline}
                                            onChange={(e) => setNewJob({ ...newJob, applicationDeadline: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Job Location</label>
                                    <div className="relative group">
                                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <input
                                            type="text"
                                            value={newJob.location}
                                            onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Ex: Remote / Bengaluru"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Description & Requirements</label>
                                <textarea
                                    rows="4"
                                    value={newJob.jobDescription}
                                    onChange={(e) => setNewJob({ ...newJob, jobDescription: e.target.value })}
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-3xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                                    placeholder="Outline job responsibilities, tech stack, and growth opportunities..."
                                />
                            </div>
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Hiring Workflow</label>
                                    <button
                                        onClick={addWorkflowRound}
                                        className="text-[9px] font-black uppercase tracking-widest text-indigo-500 flex items-center gap-1 hover:underline"
                                    >
                                        <Plus className="w-3 h-3" /> Append Round
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {newJob.hiringWorkflow.map((round, idx) => (
                                        <div key={idx} className="flex gap-4 p-5 rounded-[28px] bg-slate-50/50 border border-slate-100 items-start hover:bg-slate-50 transition-colors">
                                            <div className="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center text-[10px] font-black text-indigo-600 shadow-sm border border-indigo-200">
                                                {round.round}
                                            </div>
                                            <div className="flex-1 grid grid-cols-2 gap-4">
                                                <input
                                                    type="text"
                                                    value={round.name}
                                                    onChange={(e) => updateWorkflowRound(idx, 'name', e.target.value)}
                                                    className="w-full bg-white border-none rounded-xl text-[11px] font-black px-4 py-2 hover:bg-slate-50 transition-colors"
                                                    placeholder="Round Title"
                                                />
                                                <input
                                                    type="text"
                                                    value={round.description}
                                                    onChange={(e) => updateWorkflowRound(idx, 'description', e.target.value)}
                                                    className="w-full bg-white border-none rounded-xl text-[10px] font-bold px-4 py-2 hover:bg-slate-50 transition-colors italic text-slate-400"
                                                    placeholder="Description (Step Details)"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Target Skillsets</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={skillInput}
                                        onChange={(e) => setSkillInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                                        className="flex-1 px-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                        placeholder="Add Skill (Ex: React, Kubernetes)"
                                    />
                                    <button
                                        onClick={addSkill}
                                        className="px-6 bg-indigo-50 text-indigo-600 rounded-2xl text-[10px] font-black hover:bg-indigo-100 transition-colors uppercase tracking-widest"
                                    >
                                        Inject
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {newJob.requiredSkills.map(skill => (
                                        <Badge key={skill} variant="primary" className="pl-4 pr-2 py-2 gap-2 normal-case border-indigo-100">
                                            {skill}
                                            <button onClick={() => removeSkill(skill)} className="hover:text-red-500 transition-colors">
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                    {newJob.requiredSkills.length === 0 && <p className="text-[10px] italic text-slate-300 ml-1">No skills specified yet...</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {currentStep === 3 && (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                            <div className="bg-indigo-50/50 rounded-[32px] p-8 border border-indigo-100 space-y-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <AlertCircle className="w-5 h-5 text-indigo-500" />
                                    <h3 className="text-sm font-black tracking-tight text-indigo-950 uppercase italic">Gatekeeping Criteria</h3>
                                </div>
                                <div className="grid grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-indigo-400 ml-1">Min CGPA</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            value={newJob.minCgpa}
                                            onChange={(e) => setNewJob({ ...newJob, minCgpa: parseFloat(e.target.value) })}
                                            className="w-full px-4 py-4 bg-white border-none rounded-2xl text-xs font-black text-indigo-900 focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-indigo-400 ml-1">10th %</label>
                                        <input
                                            type="number"
                                            value={newJob.minTenthPercentage}
                                            onChange={(e) => setNewJob({ ...newJob, minTenthPercentage: parseFloat(e.target.value) })}
                                            className="w-full px-4 py-4 bg-white border-none rounded-2xl text-xs font-black text-indigo-900 focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-indigo-400 ml-1">12th %</label>
                                        <input
                                            type="number"
                                            value={newJob.minTwelfthPercentage}
                                            onChange={(e) => setNewJob({ ...newJob, minTwelfthPercentage: parseFloat(e.target.value) })}
                                            className="w-full px-4 py-4 bg-white border-none rounded-2xl text-xs font-black text-indigo-900 focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-indigo-400 ml-1">Maximum Allowed Backlogs</label>
                                    <input
                                        type="number"
                                        value={newJob.maxBacklogs}
                                        onChange={(e) => setNewJob({ ...newJob, maxBacklogs: parseInt(e.target.value) })}
                                        className="w-full px-4 py-4 bg-white border-none rounded-2xl text-xs font-black text-indigo-900 focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                    />
                                </div>
                            </div>

                            <div className="p-8 rounded-[32px] glass-card border border-slate-100 flex items-start gap-4">
                                <div className="p-3 bg-slate-50 rounded-2xl">
                                    <Users className="w-6 h-6 text-slate-400" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black tracking-tight uppercase">Department Restriction</h4>
                                    <p className="text-[10px] font-bold text-slate-400 mt-1 leading-relaxed italic">
                                        As a Department Moderator, this drive will be automatically isolated to your respective department. This ensures data segregation and targeted outreach.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-slate-50 bg-slate-50/50 flex items-center justify-between">
                    <button
                        onClick={() => currentStep > 1 ? setCurrentStep(prev => prev - 1) : onClose()}
                        className="px-8 py-4 glass-card rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-white transition-all border border-slate-200"
                    >
                        {currentStep === 1 ? 'Cancel' : 'Previous Step'}
                    </button>

                    {currentStep < 3 ? (
                        <button
                            onClick={() => setCurrentStep(prev => prev + 1)}
                            disabled={!newJob.companyName || !newJob.role || !newJob.ctc}
                            className="flex items-center gap-2 px-10 py-4 bg-indigo-950 text-white rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-950/20 hover:scale-105 transition-all disabled:opacity-50"
                        >
                            Continue Deployment <ChevronRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            onClick={handleCreateJob}
                            disabled={isSubmitting}
                            className="flex items-center gap-2 px-10 py-4 bg-indigo-950 text-white rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-950/20 hover:scale-105 transition-all disabled:opacity-50"
                        >
                            {isSubmitting ? 'Deploying...' : 'Finalize & Deploy'} <CheckCircle2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default JobCreateModal;
