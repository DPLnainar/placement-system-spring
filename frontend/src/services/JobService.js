import ApiService from './ApiService'

const JOB_API_BASE = '/jobs'

class JobService {
    getAllJobs() {
        return ApiService.get(JOB_API_BASE)
    }

    getJobById(id) {
        return ApiService.get(`${JOB_API_BASE}/${id}`)
    }

    createJob(jobData) {
        return ApiService.post(JOB_API_BASE, jobData)
    }

    updateJob(id, jobData) {
        return ApiService.put(`${JOB_API_BASE}/${id}`, jobData)
    }

    deleteJob(id) {
        return ApiService.delete(`${JOB_API_BASE}/${id}`)
    }

    // --- Eligibility Features ---

    checkEligibility(jobId, studentId) {
        return ApiService.get(`${JOB_API_BASE}/${jobId}/check-eligibility/${studentId}`)
    }

    getEligibilityDetail(jobId, studentId) {
        return ApiService.get(`${JOB_API_BASE}/${jobId}/eligibility-detail/${studentId}`)
    }

    getEligibleJobs(studentId) {
        return ApiService.get(`${JOB_API_BASE}/eligible/${studentId}`)
    }
}

export default new JobService()
