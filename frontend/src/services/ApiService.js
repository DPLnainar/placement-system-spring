// Determine API base URL based on environment
const getAPIBaseURL = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL
  }
  // Default to localhost when in browser
  if (typeof window !== 'undefined') {
    return 'http://localhost:4090/api/v1'
  }
  return 'http://localhost:4090/api/v1'
}

export const API_BASE_URL = getAPIBaseURL()

class ApiService {
  constructor(baseURL) {
    this.baseURL = baseURL
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`

    // Check if body is FormData
    const isFormData = options.body instanceof FormData

    const headers = {
      ...options.headers,
    }

    // Only set Content-Type to application/json if not FormData
    if (!isFormData) {
      headers['Content-Type'] = 'application/json'
    }

    // Add Tenant ID header (required for login and auth endpoints)
    const tenantId = localStorage.getItem('tenant_id')
    if (tenantId) {
      headers['X-Tenant-ID'] = tenantId
    }

    // Check for access_token
    const token = localStorage.getItem('access_token')
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
      console.log('🔐 Token found in localStorage')
    }

    console.log('📤 API Request:', { url, method: options.method || 'GET', isFormData })

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      console.log('📥 API Response Status:', response.status)
      const responseData = await response.json().catch(() => ({ message: response.statusText }))
      console.log('📥 API Response Data:', responseData)

      if (response.status === 401) {
        console.warn('⚠️ 401 Unauthorized - redirecting to login')
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user_data')
        localStorage.removeItem('user_role')
        localStorage.removeItem('user_id')
        localStorage.removeItem('tenant_id')
        window.location.href = '/login'
        return null
      }

      if (!response.ok) {
        const errorMsg = responseData?.message || responseData?.error || response.statusText
        console.error('❌ API Error:', errorMsg)

        // Throw an enhanced error object
        const error = new Error(errorMsg || `HTTP ${response.status}`)
        error.status = response.status
        error.response = responseData
        throw error
      }

      // Automatic unwrapping of ApiResponseDTO structure
      if (responseData && responseData.hasOwnProperty('success') && responseData.hasOwnProperty('data')) {
        console.log('🔄 Auto-unwrapping ApiResponseDTO data')
        return responseData.data
      }

      console.log('✅ API Success - returning response:', responseData)
      return responseData
    } catch (error) {
      console.error('❌ API Request Failed:', { url, error: error.message })
      throw error
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' })
  }

  post(endpoint, body, options = {}) {
    const isFormData = body instanceof FormData
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: isFormData ? body : JSON.stringify(body),
    })
  }

  put(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    })
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' })
  }

  patch(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    })
  }
}

export default new ApiService(API_BASE_URL)
