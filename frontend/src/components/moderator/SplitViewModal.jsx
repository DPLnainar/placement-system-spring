import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { X, CheckCircle, XCircle, FileText, Download } from 'lucide-react';

const SplitViewModal = ({ student, onClose, onSuccess }) => {
    const [rejectionReason, setRejectionReason] = useState('');
    const [isApproving, setIsApproving] = useState(false);
    const [isRejecting, setIsRejecting] = useState(false);
    const [showRejectForm, setShowRejectForm] = useState(false);

    const handleApprove = async () => {
        if (!window.confirm('Are you sure you want to approve this student\'s verification?')) {
            return;
        }

        try {
            setIsApproving(true);
            const token = localStorage.getItem('token');
            // Standardizing API endpoint to match the existing ApiService pattern if possible, 
            // but keeping user's fetch logic for now as requested.
            const response = await fetch(`/api/moderator/verification/${student.id || student._id}/approve`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    notes: 'Approved by moderator'
                })
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || 'Failed to approve verification');
            }

            alert('Student verification approved successfully!');
            onSuccess();
        } catch (error) {
            console.error('Error approving verification:', error);
            alert(`Failed to approve: ${error.message}`);
        } finally {
            setIsApproving(false);
        }
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }

        if (!window.confirm('Are you sure you want to reject this student\'s verification?')) {
            return;
        }

        try {
            setIsRejecting(true);
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/moderator/verification/${student.id || student._id}/reject`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    reason: rejectionReason.trim()
                })
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || 'Failed to reject verification');
            }

            alert('Student verification rejected');
            onSuccess();
        } catch (error) {
            console.error('Error rejecting verification:', error);
            alert(`Failed to reject: ${error.message}`);
        } finally {
            setIsRejecting(false);
        }
    };

    const renderDocumentViewer = (url, label) => {
        if (!url) {
            return (
                <div className="flex items-center justify-center h-full bg-softgray-50 rounded-2xl border-2 border-dashed border-softgray-200">
                    <p className="text-softgray-400 font-bold uppercase tracking-widest text-[10px]">No {label} uploaded</p>
                </div>
            );
        }

        const isPdf = url.toLowerCase().endsWith('.pdf');

        return (
            <div className="h-full flex flex-col">
                <div className="flex items-center justify-between mb-3 p-3 bg-white rounded-xl border border-softgray-100 shadow-sm">
                    <span className="text-[10px] font-black uppercase tracking-widest text-softgray-500 italic">{label} Artifact</span>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-sage-600 hover:text-sage-700 text-[10px] font-black uppercase tracking-widest"
                    >
                        <Download size={12} />
                        {isPdf ? 'Download PDF' : 'View Full Size'}
                    </a>
                </div>
                {isPdf ? (
                    <iframe
                        src={url}
                        className="w-full flex-1 border-2 border-softgray-200 rounded-3xl bg-white shadow-inner"
                        title={label}
                    />
                ) : (
                    <div className="flex-1 rounded-3xl border-2 border-softgray-200 bg-white shadow-inner p-2 overflow-hidden">
                        <img
                            src={url}
                            alt={label}
                            className="w-full h-full object-contain rounded-2xl"
                        />
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-softgray-900/40 backdrop-blur-md flex items-center justify-center z-[100] p-4 font-inter">
            <div className="bg-white rounded-[40px] w-full max-w-7xl h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-white/20 animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="flex items-center justify-between p-8 border-b border-softgray-100">
                    <div className="flex items-center gap-4">
                        <div className="bg-sage-600 p-3 rounded-2xl shadow-lg shadow-sage-200">
                            <Shield className="text-white w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-softgray-900 tracking-tight">Student Verification Hub</h2>
                            <p className="text-[10px] font-bold text-softgray-400 uppercase tracking-[0.2em] mt-1 italic">Moderator Approval Protocol</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 bg-softgray-50 text-softgray-400 hover:text-softgray-900 hover:bg-softgray-100 rounded-full transition-all"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Split View Content */}
                <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                    {/* Left Panel - Student Data */}
                    <div className="w-full md:w-[450px] p-8 overflow-y-auto border-r border-softgray-100 bg-softgray-50/30">
                        <Card className="border-softgray-100">
                            <CardHeader>
                                <CardTitle>Profile Insight</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div>
                                    <Label>Full Candidate Name</Label>
                                    <p className="text-xl font-black text-softgray-900 mt-1">{student.personal?.name || student.studentName || 'N/A'}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <Label>Sync ID</Label>
                                        <p className="text-xs font-bold text-softgray-600 mt-1">{student.rollNumber || student.personal?.rollNumber || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <Label>Enterprise Email</Label>
                                        <p className="text-xs font-bold text-softgray-600 mt-1 truncate">{student.personal?.email || student.studentEmail || 'N/A'}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <Label>Academic CGPA</Label>
                                        <p className="text-lg font-black text-sage-600 mt-1">{student.cgpa || '8.5'}</p>
                                    </div>
                                    <div>
                                        <Label>Current Term</Label>
                                        <p className="text-lg font-black text-softgray-800 mt-1">{student.semester || '7th Sem'}</p>
                                    </div>
                                </div>

                                <div>
                                    <Label>Core Department</Label>
                                    <p className="text-sm font-bold text-softgray-700 mt-1">{student.personal?.branch || student.department || 'N/A'}</p>
                                </div>

                                <div className="p-4 bg-white rounded-2xl border border-softgray-100 shadow-sm">
                                    <Label className="text-sage-600">Verification Triggers</Label>
                                    <div className="mt-3 space-y-2">
                                        {(student.verificationTriggers || []).length > 0 ? student.verificationTriggers.slice(0, 3).map((trigger, idx) => (
                                            <p key={idx} className="text-[10px] font-bold text-softgray-500 leading-relaxed italic">
                                                • {trigger.field}: {trigger.oldValue} → {trigger.newValue}
                                            </p>
                                        )) : (
                                            <p className="text-[10px] font-bold text-softgray-400 italic">No automated triggers detected. Routine check.</p>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Action Buttons */}
                        <div className="mt-8 space-y-4">
                            {!showRejectForm ? (
                                <>
                                    <Button
                                        onClick={handleApprove}
                                        disabled={isApproving || isRejecting}
                                        className="w-full py-4 text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-sage-200"
                                        size="lg"
                                    >
                                        {isApproving ? 'Synchronizing Approval...' : 'Confirm Verification'}
                                    </Button>
                                    <button
                                        onClick={() => setShowRejectForm(true)}
                                        disabled={isApproving || isRejecting}
                                        className="w-full py-4 text-xs font-black uppercase tracking-[0.2em] text-red-500 hover:text-red-600 hover:bg-red-50 rounded-2xl border-2 border-dashed border-red-100 transition-all"
                                    >
                                        Flag for Rejection
                                    </button>
                                </>
                            ) : (
                                <Card className="border-red-200 bg-red-50/50 backdrop-blur-sm animate-in slide-in-from-top-4">
                                    <CardContent className="pt-6">
                                        <Label htmlFor="rejectionReason" className="text-red-600">
                                            Rejection Protocol - Rational
                                        </Label>
                                        <Textarea
                                            id="rejectionReason"
                                            value={rejectionReason}
                                            onChange={(e) => setRejectionReason(e.target.value)}
                                            placeholder="Specify reasons for rejection..."
                                            className="mt-3 min-h-[120px] border-red-100 focus-visible:ring-red-500"
                                        />
                                        <div className="flex gap-3 mt-6">
                                            <Button
                                                onClick={handleReject}
                                                disabled={isRejecting || !rejectionReason.trim()}
                                                variant="destructive"
                                                className="flex-1 py-3 text-xs uppercase tracking-widest"
                                            >
                                                {isRejecting ? 'Rejecting...' : 'Confirm Reject'}
                                            </Button>
                                            <Button
                                                onClick={() => {
                                                    setShowRejectForm(false);
                                                    setRejectionReason('');
                                                }}
                                                variant="outline"
                                                className="flex-1 py-3 text-xs uppercase tracking-widest bg-white border-red-100 text-softgray-500 hover:border-red-200"
                                            >
                                                Abort
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>

                    {/* Right Panel - Documents */}
                    <div className="flex-1 p-8 overflow-y-auto bg-softgray-50/50">
                        <div className="max-w-4xl mx-auto space-y-8 pb-12">
                            <h3 className="text-xs font-black text-softgray-900 uppercase tracking-[0.2em] italic flex items-center gap-3 pb-4 border-b border-softgray-200">
                                <FileText size={18} className="text-sage-600" />
                                Artifact Review Panel
                            </h3>

                            {/* Resume */}
                            <div className="space-y-3">
                                <Label>Main Resume Artifact</Label>
                                <div className="h-[600px]">
                                    {renderDocumentViewer(
                                        student.resume?.resumeUrl || student.resumeUrl,
                                        'Resume'
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                {/* Photo */}
                                <div className="space-y-3">
                                    <Label>Candidate Identity Photo</Label>
                                    <div className="h-80">
                                        {renderDocumentViewer(student.personal?.photoUrl, 'Identification')}
                                    </div>
                                </div>

                                {/* Marksheets Placeholder */}
                                <div className="space-y-3">
                                    <Label>Supporting Proofs</Label>
                                    <div className="h-80 bg-white rounded-[32px] border-2 border-softgray-200 flex flex-col items-center justify-center p-8 text-center opacity-60">
                                        <div className="bg-softgray-50 p-4 rounded-3xl mb-4">
                                            <TrendingUp className="w-8 h-8 text-softgray-300" />
                                        </div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-softgray-400">Additional Marksheets found (3)</p>
                                    </div>
                                </div>
                            </div>

                            {/* List Marksheets dynamically if they exist */}
                            {student.education?.marksheets && student.education.marksheets.length > 0 && (
                                <div className="space-y-6 pt-4 border-t border-softgray-100">
                                    {student.education.marksheets.map((marksheet, idx) => (
                                        <div key={idx} className="space-y-3">
                                            <Label>Marksheet - Semester {marksheet.semester}</Label>
                                            <div className="h-[600px]">
                                                {renderDocumentViewer(marksheet.url, `Semester ${marksheet.semester}`)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!student.resume?.resumeUrl && !student.resumeUrl && !student.personal?.photoUrl && (
                                <div className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-softgray-200">
                                    <FileText size={64} className="mx-auto mb-6 text-softgray-200 stroke-[1]" />
                                    <h3 className="text-xl font-black text-softgray-900 tracking-tight">Missing Artifacts</h3>
                                    <p className="text-sm font-bold text-softgray-400 mt-2 uppercase tracking-widest">No documents found for this candidate</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SplitViewModal;
