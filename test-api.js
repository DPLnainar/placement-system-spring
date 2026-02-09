const API_BASE_URL = 'http://localhost:4090/api/v1'

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    console.log('📤 API Request:', { url, method: options.method || 'GET' })

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      console.log('📥 API Response Status:', response.status)
      const responseData = await response.json()
      console.log('📥 API Response Data:', JSON.stringify(responseData, null, 2))

      if (!response.ok) {
        const errorMsg = responseData?.message || responseData?.error || response.statusText
        console.error('❌ API Error:', errorMsg)
        throw new Error(errorMsg || `HTTP ${response.status}`)
      }

      console.log('✅ API Success - returning response')
      return responseData
    } catch (error) {
      console.error('❌ API Request Failed:', { url, error: error.message })
      throw error
    }
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    })
  }
}

const apiService = new ApiService()

async function testLogin() {
  console.log('\n=== TESTING LOGIN ===\n')
  try {
    const response = await apiService.post('/auth/login', {
      email: 'superadmin@placement-os.com',
      password: 'InitialSecurePass123!'
    })

    console.log('\n=== RESPONSE RECEIVED ===')
    console.log('Type:', typeof response)
    console.log('Keys:', Object.keys(response))
    console.log('response.data:', response?.data)
    
    if (response?.data) {
      console.log('\n✓ response.data EXISTS')
      console.log('  - accessToken:', response.data?.accessToken ? 'YES' : 'NO')
      console.log('  - user:', response.data?.user ? 'YES' : 'NO')
      console.log('  - refreshToken:', response.data?.refreshToken ? 'YES' : 'NO')
    } else {
      console.log('\n✗ response.data MISSING')
    }

  } catch (error) {
    console.error('\n❌ ERROR:', error.message)
    console.error('Stack:', error.stack)
  }
}

testLogin().then(() => {
  console.log('\n=== TEST COMPLETE ===\n')
  process.exit(0)
}).catch(err => {
  console.error('Fatal error:', err)
  process.exit(1)
})
