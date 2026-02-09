import ApiService from './ApiService';

const INTERVIEW_API_BASE = '/interviews';

const InterviewService = {
    /**
     * Schedule a new interview
     * @param {Object} data - { applicationId, roundType, scheduledTime, durationMinutes, meetingLink, location }
     */
    scheduleInterview: (data) => ApiService.post(INTERVIEW_API_BASE, data),

    /**
     * Update an existing interview
     * @param {string} id 
     * @param {Object} data 
     */
    updateInterview: (id, data) => ApiService.put(`${INTERVIEW_API_BASE}/${id}`, data),

    /**
     * Update interview status
     * @param {string} id 
     * @param {string} status 
     * @param {string} feedback 
     */
    updateStatus: (id, status, feedback) => {
        const queryParams = new URLSearchParams({ status });
        if (feedback) queryParams.append('feedback', feedback);
        return ApiService.patch(`${INTERVIEW_API_BASE}/${id}/status?${queryParams.toString()}`);
    },

    /**
     * Cancel an interview
     * @param {string} id 
     */
    cancelInterview: (id) => ApiService.delete(`${INTERVIEW_API_BASE}/${id}`),

    /**
     * Get interview details by ID
     * @param {string} id 
     */
    getInterviewById: (id) => ApiService.get(`${INTERVIEW_API_BASE}/${id}`),

    /**
     * Get all interviews for a specific application
     * @param {string} applicationId 
     */
    getInterviewsForApplication: (applicationId) => ApiService.get(`${INTERVIEW_API_BASE}/application/${applicationId}`),

    /**
     * Get all interviews for a specific job
     * @param {string} jobId 
     */
    getInterviewsForJob: (jobId) => ApiService.get(`${INTERVIEW_API_BASE}/job/${jobId}`),

    /**
     * Get interviews for the logged-in student
     */
    getMyInterviews: () => ApiService.get(`${INTERVIEW_API_BASE}/student/me`),

    /**
     * Get interviews for calendar view within a date range
     * @param {string} start - ISO DateTime string
     * @param {string} end - ISO DateTime string
     */
    getCalendarInterviews: (start, end) => ApiService.get(`${INTERVIEW_API_BASE}/calendar?start=${start}&end=${end}`),
};

export default InterviewService;
