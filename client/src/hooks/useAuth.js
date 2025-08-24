import { useState, useEffect } from 'react'
import { apiClient, API_ENDPOINTS } from '../config/api'
import toast from 'react-hot-toast'

export const useAuth = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is stored in localStorage
    const storedUser = localStorage.getItem('madhumaymitra_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      setLoading(true)
      const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, {
        email,
        password
      })

      if (response.data.success) {
        const userData = response.data.user
        setUser(userData)
        localStorage.setItem('madhumaymitra_user', JSON.stringify(userData))
        toast.success('Login successful!')
        return userData
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed'
      toast.error(message)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('madhumaymitra_user')
    toast.success('Logged out successfully')
  }

  const register = async (userData) => {
    try {
      setLoading(true)
      const response = await apiClient.post(API_ENDPOINTS.AUTH.REGISTER, userData)

      if (response.data.success) {
        const newUser = response.data.user
        setUser(newUser)
        localStorage.setItem('madhumaymitra_user', JSON.stringify(userData))
        toast.success('Registration successful!')
        return newUser
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Registration failed'
      toast.error(message)
      throw error
    } finally {
      setLoading(false)
    }
  }

  return {
    user,
    loading,
    login,
    logout,
    register,
    isAuthenticated: !!user
  }
} 