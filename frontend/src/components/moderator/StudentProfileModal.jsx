import React, { useState, useEffect } from 'react';
import {
    X, User, Mail, Hash, BookOpen, Star, AlertCircle,
    CheckCircle2, Edit3, Save, Trash2, Award, Zap,
    FileText, Phone, GraduationCap, Calendar
} from 'lucide-react';
import ApiService from '../../services/ApiService';
import { Badge } from '../ui/badge';

const StudentProfileModal = ({ student, isOpen, onClose, onSuccess }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phoneNumber: '',
        rollNumber: '',
        cgpa: '',
        graduationYear: '',
        activeBacklogs: '',
        skills: []
    });
    const [skillInput, setSkillInput] = useState('');

    useEffect(() => {
        if (student && isOpen) {
            setFormData({
                firstName: student.firstName || '',
                lastName: student.lastName || '',
                phoneNumber: student.phoneNumber || '',
                rollNumber: student.rollNumber || '',
                cgpa: student.cgpa || '',
                graduationYear: student.graduationYear || '',
                activeBacklogs: student.activeBacklogs || 0,
                skills: student.skills || []
            });
            setIsEditing(false);
        }
    }, [student, isOpen]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await ApiService.patch(`/students/profiles/${student.id}`, {
                ...formData,
                cgpa: parseFloat(formData.cgpa),
                activeBacklogs: parseInt(formData.activeBacklogs)
            });
            onSuccess();
            setIsEditing(false);
        } catch (error) {
            console.error('Failed to update student profile:', error);
            alert('Update failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setIsSaving(false);
        }
    };

    const addSkill = () => {
        if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
            setFormData({
                ...formData,
                skills: [...formData.skills, skillInput.trim()]
            });
            setSkillInput('');
        }
    };

    const removeSkill = (skill) => {
        setFormData({
            ...formData,
            skills: formData.skills.filter(s => s !== skill)
        });
    };

    if (!isOpen || !student) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden glass-card bg-white rounded-[40px] shadow-2xl border border-white flex flex-col animate-in zoom-in-95 duration-500">

                {/* Header */}
                <div className="flex items-center justify-between p-8 border-b border-slate-50">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-indigo-950 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-indigo-900/20">
                            {formData.firstName?.[0]}
                        </div>
                        <div>
                            <h2 className="text-2xl font-black tracking-tight text-slate-900 italic">
                                {isEditing ? 'Modify Student Record' : `${formData.firstName} ${formData.lastName}`}
                            </h2>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1 flex items-center gap-1.5">
                                <Zap className="w-3 h-3 text-indigo-500" />
                                Department: {student.departmentName || 'ECE'} • {student.rollNumber}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="p-3 bg-slate-50 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-2xl transition-all border border-slate-100"
                            >
                                <Edit3 className="w-5 h-5" />
                            </button>
                        ) : (
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all"
                            >
                                Cancel
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className="p-3 hover:bg-slate-50 rounded-2xl transition-all"
                        >
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">

                    {/* Primary Info */}
                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Identity Details</label>
                            <div className="space-y-3">
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all disabled:opacity-70 disabled:bg-slate-50/50"
                                        placeholder="First Name"
                                    />
                                </div>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all disabled:opacity-70 disabled:bg-slate-50/50"
                                        placeholder="Last Name"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Academics & Sync</label>
                            <div className="space-y-3">
                                <div className="relative group">
                                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={formData.rollNumber}
                                        onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all disabled:opacity-70 disabled:bg-slate-50/50"
                                        placeholder="Roll Number"
                                    />
                                </div>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                    <input
                                        type="email"
                                        disabled={true}
                                        value={student.email}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold opacity-40 cursor-not-allowed"
                                        placeholder="Email (Locked)"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Performance Benchmarks */}
                    <div className="bg-indigo-50/50 p-8 rounded-[32px] border border-indigo-100">
                        <div className="flex items-center gap-3 mb-8">
                            <BookOpen className="w-5 h-5 text-indigo-500" />
                            <h3 className="text-sm font-black tracking-tight text-indigo-950 uppercase italic">Performance Artifacts</h3>
                        </div>
                        <div className="grid grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-indigo-400 ml-1">Current CGPA</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    disabled={!isEditing}
                                    value={formData.cgpa}
                                    onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                                    className="w-full px-5 py-4 bg-white border-none rounded-2xl text-sm font-black text-indigo-950 focus:ring-2 focus:ring-indigo-500 shadow-sm disabled:bg-transparent disabled:shadow-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-indigo-400 ml-1">Backlogs</label>
                                <input
                                    type="number"
                                    disabled={!isEditing}
                                    value={formData.activeBacklogs}
                                    onChange={(e) => setFormData({ ...formData, activeBacklogs: e.target.value })}
                                    className="w-full px-5 py-4 bg-white border-none rounded-2xl text-sm font-black text-indigo-950 focus:ring-2 focus:ring-indigo-500 shadow-sm disabled:bg-transparent disabled:shadow-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-indigo-400 ml-1">Batch Year</label>
                                <input
                                    type="number"
                                    disabled={!isEditing}
                                    value={formData.graduationYear}
                                    onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                                    className="w-full px-5 py-4 bg-white border-none rounded-2xl text-sm font-black text-indigo-950 focus:ring-2 focus:ring-indigo-500 shadow-sm disabled:bg-transparent disabled:shadow-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Skills & Expertise */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Skill Matrix</label>
                            {isEditing && (
                                <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest italic animate-pulse">Update Mode Active</p>
                            )}
                        </div>

                        {isEditing && (
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                                    className="flex-1 px-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                                    placeholder="Append Skill..."
                                />
                                <button
                                    onClick={addSkill}
                                    className="px-6 bg-indigo-950 text-white rounded-2xl text-[10px] font-black hover:scale-105 transition-all uppercase tracking-widest"
                                >
                                    Inject
                                </button>
                            </div>
                        )}

                        <div className="flex flex-wrap gap-2 pt-2">
                            {formData.skills.map(skill => (
                                <Badge key={skill} variant="primary" className={`pl-4 ${isEditing ? 'pr-2' : 'pr-4'} py-2 gap-2 normal-case border-indigo-100 bg-indigo-50 shadow-sm`}>
                                    <span className="text-indigo-950">{skill}</span>
                                    {isEditing && (
                                        <button onClick={() => removeSkill(skill)} className="hover:text-red-500 transition-colors p-1">
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    )}
                                </Badge>
                            ))}
                            {formData.skills.length === 0 && (
                                <p className="text-[10px] italic text-slate-300 ml-1 select-none">No skills mapped to this artifact yet...</p>
                            )}
                        </div>
                    </div>

                    {/* Documents */}
                    <div className="pt-6 border-t border-slate-50">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1 mb-6 block">Submitted Artifacts</label>
                        <div className="grid grid-cols-2 gap-4">
                            <a
                                href={student.resumeS3Url}
                                target="_blank"
                                rel="noreferrer"
                                className={`flex items-center gap-4 p-5 rounded-3xl border border-slate-100 bg-white hover:bg-slate-50 transition-all group ${!student.resumeS3Url && 'opacity-30 grayscale pointer-events-none'}`}
                            >
                                <div className="p-3 bg-red-50 rounded-xl group-hover:scale-110 transition-transform">
                                    <FileText className="w-5 h-5 text-red-500" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-tight">Main Resume</p>
                                    <p className="text-[8px] font-bold text-slate-300 uppercase italic">PDF ARTIFACT</p>
                                </div>
                            </a>
                            <div className="flex items-center gap-4 p-5 rounded-3xl border border-slate-100 bg-slate-50/50 opacity-50 italic">
                                <div className="p-3 bg-slate-100 rounded-xl">
                                    <Award className="w-5 h-5 text-slate-400" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-tight">Certification Box</p>
                                    <p className="text-[8px] font-bold text-slate-300 uppercase">Coming Soon</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                {isEditing && (
                    <div className="p-8 border-t border-slate-50 bg-slate-50/50 flex items-center justify-end gap-3">
                        <button
                            disabled={isSaving}
                            onClick={handleSave}
                            className="flex items-center gap-2 px-10 py-4 bg-indigo-950 text-white rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-950/20 hover:scale-105 transition-all disabled:opacity-50"
                        >
                            {isSaving ? 'Synchronizing...' : 'Finalize & Overwrite'} <Save className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentProfileModal;
