import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Activity, Scale, TrendingUp, Plus, BarChart3, Calendar } from 'lucide-react'
import { apiClient, API_ENDPOINTS } from '../config/api'
import { format } from 'date-fns'

const Dashboard = ({ user }) => {
  const navigate = useNavigate()
  const [vitalsSummary, setVitalsSummary] = useState(null)
  const [recentVitals, setRecentVitals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [user.id])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch vitals summary
      const summaryResponse = await apiClient.get(`${API_ENDPOINTS.VITALS.SUMMARY}?userId=${user.id}&days=7`)
      if (summaryResponse.data.success) {
        setVitalsSummary(summaryResponse.data.data)
      }
      
      // Fetch recent vitals
      const vitalsResponse = await apiClient.get(`${API_ENDPOINTS.VITALS.BASE}?userId=${user.id}&limit=5`)
      if (vitalsResponse.data.success) {
        setRecentVitals(vitalsResponse.data.data)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getHealthStatus = (value, type) => {
    if (!value) return { status: 'No Data', color: 'text-gray-500', bgColor: 'bg-gray-100' }
    
    switch (type) {
      case 'blood_sugar':
        if (value < 70) return { status: 'Low', color: 'text-warning-600', bgColor: 'bg-warning-100' }
        if (value > 180) return { status: 'High', color: 'text-danger-600', bgColor: 'bg-danger-100' }
        return { status: 'Normal', color: 'text-health-600', bgColor: 'bg-health-100' }
      
      case 'blood_pressure':
        if (value > 140) return { status: 'High', color: 'text-danger-600', bgColor: 'bg-danger-100' }
        if (value < 90) return { status: 'Low', color: 'text-warning-600', bgColor: 'bg-warning-100' }
        return { status: 'Normal', color: 'text-health-600', bgColor: 'bg-health-100' }
      
      case 'heart_rate':
        if (value > 100) return { status: 'High', color: 'text-danger-600', bgColor: 'bg-danger-100' }
        if (value < 60) return { status: 'Low', color: 'text-warning-600', bgColor: 'bg-warning-100' }
        return { status: 'Normal', color: 'text-health-600', bgColor: 'bg-health-100' }
      
      default:
        return { status: 'Normal', color: 'text-gray-600', bgColor: 'bg-gray-100' }
    }
  }

  const handleLogVitals = () => {
    navigate('/vitals/log')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {user.first_name}! 👋</h1>
        <p className="text-primary-100">
          Track your health journey with MadhumayMitra. Your diabetes companion is here to help.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Plus className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Log Vitals</h3>
              <p className="text-sm text-gray-500">Record today's metrics</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-health-100 rounded-lg">
              <BarChart3 className="w-5 h-5 text-health-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">View History</h3>
              <p className="text-sm text-gray-500">Check your progress</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-warning-100 rounded-lg">
              <Calendar className="w-5 h-5 text-warning-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Set Reminders</h3>
              <p className="text-sm text-gray-500">Never miss a check</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/ai-insights')}>
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">AI Insights</h3>
              <p className="text-sm text-gray-500">Get health tips</p>
            </div>
          </div>
        </div>
      </div>

      {/* Health Overview */}
      {vitalsSummary && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Health Overview (Last 7 Days)</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Blood Sugar */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3 mb-2">
                <Activity className="w-5 h-5 text-primary-600" />
                <h3 className="font-medium text-gray-900">Blood Sugar</h3>
              </div>
              {vitalsSummary.avg_blood_sugar ? (
                <>
                  <p className="text-2xl font-bold text-gray-900">
                    {vitalsSummary.avg_blood_sugar.toFixed(0)} mg/dL
                  </p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getHealthStatus(vitalsSummary.avg_blood_sugar, 'blood_sugar').bgColor} ${getHealthStatus(vitalsSummary.avg_blood_sugar, 'blood_sugar').color}`}>
                    {getHealthStatus(vitalsSummary.avg_blood_sugar, 'blood_sugar').status}
                  </span>
                </>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>

            {/* Blood Pressure */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3 mb-2">
                <Heart className="w-5 h-5 text-danger-600" />
                <h3 className="font-medium text-gray-900">Blood Pressure</h3>
              </div>
              {vitalsSummary.avg_bp_systolic && vitalsSummary.avg_bp_diastolic ? (
                <>
                  <p className="text-2xl font-bold text-gray-900">
                    {vitalsSummary.avg_bp_systolic.toFixed(0)}/{vitalsSummary.avg_bp_diastolic.toFixed(0)}
                  </p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getHealthStatus(vitalsSummary.avg_bp_systolic, 'blood_pressure').bgColor} ${getHealthStatus(vitalsSummary.avg_bp_systolic, 'blood_pressure').color}`}>
                    {getHealthStatus(vitalsSummary.avg_bp_systolic, 'blood_pressure').status}
                  </span>
                </>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>

            {/* Weight */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3 mb-2">
                <Scale className="w-5 h-5 text-warning-600" />
                <h3 className="font-medium text-gray-900">Weight</h3>
              </div>
              {vitalsSummary.avg_weight ? (
                <p className="text-2xl font-bold text-gray-900">
                  {vitalsSummary.avg_weight.toFixed(1)} kg
                </p>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>

            {/* Heart Rate */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3 mb-2">
                <Heart className="w-5 h-5 text-health-600" />
                <h3 className="font-medium text-gray-900">Heart Rate</h3>
              </div>
              {vitalsSummary.avg_heart_rate ? (
                <>
                  <p className="text-2xl font-bold text-gray-900">
                    {vitalsSummary.avg_heart_rate.toFixed(0)} bpm
                  </p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getHealthStatus(vitalsSummary.avg_heart_rate, 'heart_rate').bgColor} ${getHealthStatus(vitalsSummary.avg_heart_rate, 'heart_rate').color}`}>
                    {getHealthStatus(vitalsSummary.avg_heart_rate, 'heart_rate').status}
                  </span>
                </>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recent Vitals */}
      {recentVitals.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Vitals</h2>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Blood Sugar</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Blood Pressure</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Heart Rate</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentVitals.map((vital) => (
                  <tr key={vital.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {format(new Date(vital.recorded_at), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vital.blood_sugar ? `${vital.blood_sugar} mg/dL` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vital.blood_pressure_systolic && vital.blood_pressure_diastolic 
                        ? `${vital.blood_pressure_systolic}/${vital.blood_pressure_diastolic}` 
                        : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vital.weight ? `${vital.weight} kg` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vital.heart_rate ? `${vital.heart_rate} bpm` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!vitalsSummary && recentVitals.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No vitals recorded yet</h3>
          <p className="text-gray-500 mb-6">
            Start tracking your health by logging your first vital signs.
          </p>
          <button 
            onClick={handleLogVitals}
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white font-medium rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            Log Your First Vitals
          </button>
        </div>
      )}
    </div>
  )
}

export default Dashboard 