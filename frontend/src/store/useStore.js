import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: (() => {
    try {
      const userData = localStorage.getItem('user_data')
      return userData ? JSON.parse(userData) : null
    } catch (e) {
      return null
    }
  })(),
  token: localStorage.getItem('access_token'),
  refreshToken: localStorage.getItem('refresh_token'),
  isAuthenticated: !!localStorage.getItem('access_token'),
  loading: false,
  error: null,

  setUser: (user) => {
    if (user) {
      localStorage.setItem('user_data', JSON.stringify(user))
    }
    set({ user })
  },

  setToken: (token, refreshToken) => {
    if (token) {
      localStorage.setItem('access_token', token)
    }
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken)
    }
    set({ token, refreshToken, isAuthenticated: !!token })
  },

  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user_data')
    localStorage.removeItem('user_role')
    localStorage.removeItem('user_id')
    localStorage.removeItem('tenant_id')
    set({ user: null, token: null, refreshToken: null, isAuthenticated: false })
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}))

export const useJobStore = create((set) => ({
  jobs: [],
  selectedJob: null,
  loading: false,
  error: null,

  setJobs: (jobs) => set({ jobs }),
  setSelectedJob: (job) => set({ selectedJob: job }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))

export const useApplicationStore = create((set) => ({
  applications: [],
  loading: false,
  error: null,

  setApplications: (applications) => set({ applications }),
  addApplication: (application) => set((state) => ({
    applications: [...state.applications, application],
  })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))
