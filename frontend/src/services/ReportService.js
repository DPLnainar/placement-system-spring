import ApiService from './ApiService'

const REPORT_API_BASE = '/admin/reports/eligibility'

class ReportService {
    getStatistics() {
        return ApiService.get(`${REPORT_API_BASE}/statistics`)
    }

    getJobAnalytics(page = 0, size = 10) {
        return ApiService.get(`${REPORT_API_BASE}/jobs?page=${page}&size=${size}`)
    }

    getBranchDistribution() {
        return ApiService.get(`${REPORT_API_BASE}/branches`)
    }

    getGpaDistribution() {
        return ApiService.get(`${REPORT_API_BASE}/gpa-distribution`)
    }

    getTrends(days = 30) {
        return ApiService.get(`${REPORT_API_BASE}/trends?days=${days}`)
    }

    getAppealStatistics() {
        return ApiService.get(`${REPORT_API_BASE}/appeals`)
    }

    // Download functionality
    // Note: For binary downloads, we might need a custom method in ApiService or handle it here
    async exportCSV() {
        const response = await ApiService.get(`${REPORT_API_BASE}/export/csv`, {
            responseType: 'blob' // Important for file download
        })
        return response
    }
}

export default new ReportService()
