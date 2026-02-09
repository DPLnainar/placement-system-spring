import ApiService from './ApiService'

export const authService = {
  async signup(data) {
    return ApiService.post('/auth/signup', data)
  },

  async login(email, password) {
    try {
      console.log('LOGIN Attempting login for:', email)
      const response = await ApiService.post('/auth/login', { email, password })
      console.log('LOGIN Full response:', response)
      console.log('LOGIN Response stringified:', JSON.stringify(response, null, 2))
      console.log('LOGIN Response type:', typeof response)
      console.log('LOGIN Response keys:', response ? Object.keys(response) : 'null')
      console.log('LOGIN response.data:', response?.data)
      console.log('LOGIN response.success:', response?.success)
      console.log('LOGIN response.message:', response?.message)

      // Response structure from backend:
      // { success: true, message: "...", data: { accessToken, refreshToken, user, ... }, timestamp, path }
      // or might be directly { accessToken, refreshToken, user, ... }

      let apiData = response?.data

      // If data field doesn't exist, maybe the response IS the data directly
      if (!apiData && response?.accessToken) {
        console.log('LOGIN Response appears to be data directly, not wrapped')
        apiData = response
      }

      if (!apiData) {
        console.error('LOGIN Missing data field. Full response:', JSON.stringify(response))
        throw new Error('Invalid response structure. No data field. Got: ' + JSON.stringify(response))
      }

      const accessToken = apiData?.accessToken
      const user = apiData?.user
      const refreshToken = apiData?.refreshToken

      console.log('LOGIN Extracted - Token:', !!accessToken, 'User:', user?.email, 'Role:', user?.role)

      if (!accessToken) {
        console.error('LOGIN Missing accessToken. API Data:', JSON.stringify(apiData))
        throw new Error('No access token in response')
      }
      if (!user) {
        console.error('LOGIN Missing user. API Data:', JSON.stringify(apiData))
        throw new Error('No user data in response')
      }

      console.log('LOGIN Storing in localStorage')
      // Consolidate localStorage keys
      localStorage.setItem('access_token', accessToken)
      localStorage.setItem('refresh_token', refreshToken || '')
      localStorage.setItem('user_role', user.role)
      localStorage.setItem('user_id', user.id)
      localStorage.setItem('user_data', JSON.stringify(user))

      if (user.tenantId) {
        localStorage.setItem('tenant_id', user.tenantId)
      } else {
        localStorage.removeItem('tenant_id') // Prevent stale IDs for SUPER_ADMIN
      }

      console.log('LOGIN Success! User role:', user.role)
      return { accessToken, user, refreshToken }
    } catch (error) {
      console.error('LOGIN Error:', error.message)
      console.error('LOGIN Full error:', error)
      throw error
    }
  },

  async refreshToken(refreshToken) {
    return ApiService.post('/auth/refresh-token', { refreshToken })
  },

  async logout() {
    try {
      const refreshToken = localStorage.getItem('refresh_token')
      console.log('LOGOUT Attempting logout with refreshToken:', !!refreshToken)

      // Send logout request with refreshToken if available
      const response = await ApiService.post('/auth/logout', {
        refreshToken: refreshToken || ''
      })

      console.log('LOGOUT Success:', response)

      // Clear local storage on success
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_data')
      localStorage.removeItem('user_id')
      localStorage.removeItem('user_role')
      localStorage.removeItem('tenant_id')

      return response
    } catch (error) {
      console.error('LOGOUT Error:', error.message)
      // Even if logout fails on backend, still clear local data
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_data')
      localStorage.removeItem('user_id')
      localStorage.removeItem('user_role')
      localStorage.removeItem('tenant_id')
      throw error
    }
  },

  async validateToken() {
    return ApiService.post('/auth/validate', {})
  },

  async forgotPassword(email) {
    return ApiService.post('/auth/forgot-password', { email })
  },

  async resetPassword(token, newPassword) {
    return ApiService.post('/auth/reset-password', { token, newPassword })
  },
}

export const studentService = {
  async getProfile() {
    return ApiService.get('/students/profiles/me')
  },

  async updateProfile(data) {
    return ApiService.put('/students/profiles/me', data)
  },

  async getApplications() {
    return ApiService.get('/applications/me')
  },

  async getOffers() {
    return ApiService.get('/students/offers') // TODO: Standardize this too later
  },

  async applyForJob(jobId) {
    return ApiService.post(`/applications/apply/${jobId}`)
  },

  async respondToOffer(applicationId, status) {
    return ApiService.post(`/applications/${applicationId}/respond?status=${status}`)
  },

  async uploadResume(file) {
    const formData = new FormData()
    formData.append('file', file)
    return ApiService.post('/files/upload?category=RESUME', formData)
  },

  async downloadResume() {
    // We need to fetch the blob directly
    const response = await fetch(`${ApiService.baseURL}/students/resume/generate`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        'X-Tenant-ID': localStorage.getItem('tenantId')
      }
    });

    if (!response.ok) {
      throw new Error('Failed to generate resume');
    }

    return response.blob();
  },

  async getResumeSSOToken() {
    return ApiService.get('/resume/sso');
  },

  async syncProfileToResume() {
    return ApiService.post('/resume/sync');
  },

  async getMyResumes() {
    return ApiService.get('/resume/list');
  },
}

export const jobService = {
  async getJobs(page = 0, size = 10) {
    return ApiService.get(`/jobs?page=${page}&size=${size}`)
  },

  async getJobDetails(jobId) {
    return ApiService.get(`/jobs/${jobId}`)
  },

  async checkEligibility(jobId) {
    return ApiService.get(`/jobs/${jobId}/eligibility`)
  },
}

export const adminService = {
  async getTenant() {
    return ApiService.get('/admin/tenant')
  },

  async updateTenant(data) {
    return ApiService.put('/admin/tenant', data)
  },

  async createDrive(data) {
    return ApiService.post('/admin/drives', data)
  },

  async getDrives() {
    return ApiService.get('/admin/drives')
  },

  async getAnalytics() {
    return ApiService.get('/admin/analytics')
  },

  async getUsers() {
    return ApiService.get('/admin/users')
  },

  async assignModerator(userId, departmentId) {
    return ApiService.post(`/admin/users/${userId}/assign-moderator`, { departmentId })
  },
}

export const moderatorService = {
  async getVerificationQueue() {
    return ApiService.get('/moderator/verification-queue')
  },

  async approveApplication(applicationId) {
    return ApiService.post(`/moderator/applications/${applicationId}/approve`, {})
  },

  async rejectApplication(applicationId, reason) {
    return ApiService.post(`/moderator/applications/${applicationId}/reject`, { reason })
  },

  async getDepartmentStats() {
    return ApiService.get('/moderator/department-stats')
  },

  async broadcastMessage(data) {
    return ApiService.post('/moderator/broadcast', data)
  },

  async getStudentResumes(studentId) {
    return ApiService.get(`/resume/student/${studentId}`);
  },
}
