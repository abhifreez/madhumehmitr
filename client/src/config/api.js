import axios from 'axios'

// API Base URL from environment variables
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

// Create a configured axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token if available
apiClient.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem('madhumaymitra_user')
    if (user) {
      const userData = JSON.parse(user)
      if (userData.token) {
        config.headers.Authorization = `Bearer ${userData.token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('madhumaymitra_user')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

// Helper function to build API URLs
export const buildApiUrl = (endpoint) => `${API_BASE_URL}${endpoint}`

// Common API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    VERIFY: '/api/auth/verify'
  },
  VITALS: {
    BASE: '/api/vitals',
    SUMMARY: '/api/vitals/summary',
    CREATE: '/api/vitals/create',
    UPDATE: '/api/vitals/update',
    DELETE: '/api/vitals/delete'
  },
  AI: {
    INSIGHTS: '/api/ai/insights'
  }
} 