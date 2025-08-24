import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Heart, Activity, Home, Plus, BarChart3, User, LogOut, Settings, Brain } from 'lucide-react'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import VitalsLog from './pages/VitalsLog'
import VitalsHistory from './pages/VitalsHistory'
import Profile from './pages/Profile'
import AIInsights from './pages/AIInsights'
import { useAuth } from './hooks/useAuth'
import logoImage from './assets/images/logo.jpeg'
import './App.css'

function App() {
  const { user, login, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const navigate = useNavigate()

  // Auto-login demo user for development
  useEffect(() => {
    if (!user) {
      login('demo@madhumaymitra.com', 'demo123')
    }
  }, [])

  if (!user) {
    return <Login onLogin={login} />
  }

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/' },
    { id: 'vitals', label: 'Log Vitals', icon: Plus, path: '/vitals/log' },
    { id: 'history', label: 'History', icon: BarChart3, path: '/vitals/history' },
    { id: 'ai-insights', label: 'AI Insights', icon: Brain, path: '/ai-insights' },
    { id: 'profile', label: 'Profile', icon: User, path: '/profile' },
  ]

  const handleNavigation = (path) => {
    navigate(path)
    // Update active tab based on the path
    if (path === '/') {
      setActiveTab('dashboard')
    } else if (path === '/vitals/log') {
      setActiveTab('vitals')
    } else if (path === '/vitals/history') {
      setActiveTab('history')
    } else if (path === '/ai-insights') {
      setActiveTab('ai-insights')
    } else if (path === '/profile') {
      setActiveTab('profile')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      {/* <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-primary-600 rounded-lg">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MadhumayMitra</h1>
                <p className="text-sm text-gray-500">Your Diabetes Health Companion</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {user.first_name}!
              </span>
              <button
                onClick={logout}
                className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header> */}

      {/* Desktop Sidebar */}
      <div className="hidden md:block fixed left-0 top-0 bottom-0 w-72 bg-white border-r border-gray-200 shadow-lg">
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <img 
              src={logoImage} 
              alt="MadhumayMitra Logo" 
              className="w-24 h-24 rounded-lg object-cover shadow-sm"
            />
            <div>
              <h2 className="text-lg font-bold text-gray-900">MadhumehMitr</h2>
              <p className="text-sm text-gray-500">Health Companion</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-3">
          <div className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.path)}
                  className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-primary-50 text-primary-700 border border-primary-200 shadow-sm'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm'
                  }`}
                >
                  <div className={`p-2 rounded-lg mr-3 ${
                    activeTab === item.id 
                      ? 'bg-primary-100 text-primary-600' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-medium">{item.label}</span>
                </button>
              )}
            )}
          </div>
        </nav>

        {/* User Profile Section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-full">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.first_name} {user.last_name}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
            <button
              onClick={logout}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content with proper margin for desktop sidebar */}
      <div className="md:ml-72">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/vitals/log" element={<VitalsLog user={user} />} />
            <Route path="/vitals/history" element={<VitalsHistory user={user} />} />
            <Route path="/ai-insights" element={<AIInsights user={user} />} />
            <Route path="/profile" element={<Profile user={user} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden shadow-lg">
        <div className="flex justify-around">
          {navigationItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.path)}
                className={`flex flex-col items-center py-3 px-3 min-w-0 flex-1 transition-colors ${
                  activeTab === item.id
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-6 h-6 mb-1" />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

export default App 