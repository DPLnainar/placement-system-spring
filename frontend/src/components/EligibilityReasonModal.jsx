import React, { useEffect, useState } from 'react'
import { X, AlertCircle, CheckCircle, XCircle } from 'lucide-react'
import JobService from '../services/JobService'

export const EligibilityReasonModal = ({ jobId, jobTitle, onClose }) => {
    const [details, setDetails] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const studentId = localStorage.getItem('userId') // Assuming userId is studentId
                if (!studentId) throw new Error('User ID not found')

                const data = await JobService.getEligibilityDetail(jobId, studentId)
                setDetails(data)
            } catch (err) {
                setError('Failed to load eligibility details')
                console.error(err)
            } finally {
                setLoading(false)
            }
        }

        if (jobId) {
            fetchDetails()
        }
    }, [jobId])

    if (!jobId) return null

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Eligibility Check</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6">
                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">{jobTitle}</h4>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                            <p className="text-gray-500 text-sm">Analyzing profile...</p>
                        </div>
                    ) : error ? (
                        <div className="text-red-600 bg-red-50 p-4 rounded-lg flex items-start gap-3">
                            <AlertCircle size={20} className="mt-0.5 shrink-0" />
                            <p>{error}</p>
                        </div>
                    ) : details ? (
                        <div className="space-y-4">
                            <div className={`flex items-center gap-3 p-4 rounded-lg ${details.eligible ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                {details.eligible ? <CheckCircle size={24} /> : <XCircle size={24} />}
                                <div>
                                    <p className="font-bold text-lg">{details.eligible ? 'You are Eligible' : 'Not Eligible'}</p>
                                    <p className="text-sm opacity-90">{details.eligible ? 'You meet all the criteria for this job.' : 'You do not meet one or more requirements.'}</p>
                                </div>
                            </div>

                            {!details.eligible && details.reasons && (
                                <div>
                                    <p className="font-medium text-gray-900 mb-2">Reasons:</p>
                                    <ul className="space-y-2">
                                        {details.reasons.map((reason, index) => (
                                            <li key={index} className="flex items-start gap-2 text-gray-700 bg-gray-50 p-2 rounded border border-gray-100 text-sm">
                                                <span className="text-red-500 mt-0.5">•</span>
                                                {reason}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : null}
                </div>

                <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}
