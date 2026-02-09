import React, { useState, useEffect } from 'react'
import { Navbar } from '../components/Navbar'
import JobService from '../services/JobService'
import { studentService } from '../services/authService'
import { useApplicationStore } from '../store/useStore'
import { Briefcase, MapPin, DollarSign, CheckCircle, XCircle } from 'lucide-react'
import { EligibilityReasonModal } from '../components/EligibilityReasonModal'

export const JobsPage = () => {
  const [jobs, setJobs] = useState([])
  const [selectedJob, setSelectedJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const [eligibleJobIds, setEligibleJobIds] = useState(new Set())
  const [modalJob, setModalJob] = useState(null) // Job to show details for
  const { addApplication } = useApplicationStore()

  useEffect(() => {
    const fetchJobsAndEligibility = async () => {
      try {
        setLoading(true)
        // Fetch All Jobs
        const jobsResponse = await JobService.getAllJobs(page, 10)
        const jobsData = jobsResponse?.content || (Array.isArray(jobsResponse) ? jobsResponse : [])
        setJobs(jobsData)

        // Fetch Eligible Job IDs
        const studentId = localStorage.getItem('userId')
        if (studentId) {
          const eligibleJobs = await JobService.getEligibleJobs(studentId)
          // eligibleJobs is list of Job objects. Extract IDs.
          const ids = new Set(eligibleJobs.map(j => j.id))
          setEligibleJobIds(ids)
        }
      } catch (err) {
        setError('Failed to load jobs')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchJobsAndEligibility()
  }, [page])

  const handleApply = async (jobId) => {
    try {
      await studentService.applyForJob(jobId)
      addApplication({ jobId, status: 'PENDING', applicationDate: new Date() })
      alert('Application submitted successfully!')
      setSelectedJob(null)
    } catch (err) {
      alert(err.message || 'Failed to submit application')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Job Opportunities</h1>
          <p className="text-gray-600 mt-2">Explore available job positions</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading jobs...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="space-y-4">
                {jobs.length === 0 ? (
                  <div className="bg-white rounded-lg shadow p-8 text-center">
                    <Briefcase size={40} className="mx-auto mb-4 opacity-30" />
                    <p className="text-gray-600">No jobs available at the moment</p>
                  </div>
                ) : (
                  jobs.map((job) => (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition cursor-pointer"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{job.title}</h3>
                          <p className="text-gray-600">{job.companyName}</p>
                        </div>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                          Active
                        </span>
                      </div>

                      {/* Eligibility Badge in List View */}
                      <div className="mb-3">
                        {eligibleJobIds.has(job.id) ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle size={12} /> Eligible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <XCircle size={12} /> Not Eligible
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-4 mt-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <DollarSign size={16} />
                          <span>₹{job.ctc} LPA</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin size={16} />
                          <span>Multiple Locations</span>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mt-4">
                        Min CGPA: {job.minCgpa} | Max Backlogs: {job.maxBacklogs}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-gray-600">Page {page + 1}</span>
                <button
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>

            {selectedJob && (
              <div className="bg-white rounded-lg shadow p-6 sticky top-24 h-fit">
                <button
                  onClick={() => setSelectedJob(null)}
                  className="text-gray-400 hover:text-gray-600 float-right text-2xl"
                >
                  ✕
                </button>

                <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedJob.title}</h2>
                <p className="text-lg text-gray-600 mb-6">{selectedJob.companyName}</p>

                <div className="space-y-4 mb-6">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">CTC</p>
                    <p className="text-lg text-gray-900">₹{selectedJob.ctc} LPA</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Eligibility Criteria</p>
                    <ul className="text-sm text-gray-600 mt-2 space-y-1">
                      <li>Min CGPA: {selectedJob.minCgpa}</li>
                      <li>Max Backlogs: {selectedJob.maxBacklogs}</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Job Description</p>
                    <p className="text-sm text-gray-600 mt-2">{selectedJob.jobDescription}</p>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {eligibleJobIds.has(selectedJob.id) ? (
                    <button
                      onClick={() => handleApply(selectedJob.id)}
                      className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition"
                    >
                      Apply Now
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <button
                        disabled
                        className="w-full bg-gray-300 text-gray-500 font-semibold py-2 rounded-lg cursor-not-allowed"
                      >
                        Not Eligible
                      </button>
                      <button
                        onClick={() => setModalJob(selectedJob)}
                        className="w-full text-blue-600 text-sm hover:underline"
                      >
                        Why am I not eligible?
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {modalJob && (
        <EligibilityReasonModal
          jobId={modalJob.id}
          jobTitle={modalJob.title}
          onClose={() => setModalJob(null)}
        />
      )}
    </div>
  )
}
