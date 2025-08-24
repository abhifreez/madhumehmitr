import { useState, useEffect } from 'react'
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Activity, Loader2 } from 'lucide-react'
import { apiClient, API_ENDPOINTS } from '../config/api'
import { format } from 'date-fns'

const AIInsights = ({ user }) => {
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [recentVitals, setRecentVitals] = useState([])

  useEffect(() => {
    fetchRecentVitals()
  }, [user.id])

  const fetchRecentVitals = async () => {
    try {
      const response = await apiClient.get(`${API_ENDPOINTS.VITALS.BASE}?userId=${user.id}&limit=10`)
      if (response.data.success) {
        setRecentVitals(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching recent vitals:', error)
    }
  }

  const generateInsights = async () => {
    if (recentVitals.length === 0) {
      setError('No vitals data available for analysis')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await apiClient.post(API_ENDPOINTS.AI.INSIGHTS, {
        userId: user.id,
        vitals: recentVitals
      })

      if (response.data.success) {
        setInsights(response.data.insights)
      } else {
        setError(response.data.error || 'Failed to generate insights')
      }
    } catch (error) {
      console.error('Error generating insights:', error)
      setError(error.response?.data?.error || 'Failed to generate insights')
    } finally {
      setLoading(false)
    }
  }

  const getInsightIcon = (type) => {
    switch (type) {
      case 'improvement':
        return <TrendingUp className="w-5 h-5 text-green-600" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />
      case 'tip':
        return <Lightbulb className="w-5 h-5 text-blue-600" />
      default:
        return <Activity className="w-5 h-5 text-gray-600" />
    }
  }

  const getInsightColor = (type) => {
    switch (type) {
      case 'improvement':
        return 'bg-green-50 border-green-200 text-green-800'
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800'
      case 'tip':
        return 'bg-blue-50 border-blue-200 text-blue-800'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <Brain className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AI Health Insights</h1>
            <p className="text-purple-100">
              Get intelligent analysis of your health data with personalized recommendations
            </p>
          </div>
        </div>
        
        <button
          onClick={generateInsights}
          disabled={loading || recentVitals.length === 0}
          className="inline-flex items-center px-4 py-2 bg-white text-purple-600 font-medium rounded-md hover:bg-purple-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Brain className="w-4 h-4 mr-2" />
              Generate Insights
            </>
          )}
        </button>
      </div>

      {/* Recent Vitals Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Vitals Data</h2>
        {recentVitals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Records Analyzed</h3>
              <p className="text-2xl font-bold text-primary-600">{recentVitals.length}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Date Range</h3>
              <p className="text-sm text-gray-600">
                {format(new Date(recentVitals[recentVitals.length - 1]?.recorded_at), 'MMM dd')} - {format(new Date(recentVitals[0]?.recorded_at), 'MMM dd, yyyy')}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Latest Reading</h3>
              <p className="text-sm text-gray-600">
                {format(new Date(recentVitals[0]?.recorded_at), 'MMM dd, HH:mm')}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Data Quality</h3>
              <p className="text-sm text-gray-600">
                {recentVitals.filter(v => v.blood_sugar || v.blood_pressure_systolic || v.weight || v.heart_rate).length}/{recentVitals.length} Complete
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No vitals data available</h3>
            <p className="text-gray-500">
              Please log some vitals first to generate AI insights.
            </p>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <div>
              <h3 className="font-medium text-red-800">Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      {insights && (
        <div className="space-y-6">
          {/* Overall Summary */}
          {insights.summary && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Overall Health Summary</h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 leading-relaxed">{insights.summary}</p>
              </div>
            </div>
          )}

          {/* Key Insights */}
          {insights.keyInsights && insights.keyInsights.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h2>
              <div className="space-y-4">
                {insights.keyInsights.map((insight, index) => (
                  <div key={index} className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}>
                    <div className="flex items-start space-x-3">
                      {getInsightIcon(insight.type)}
                      <div className="flex-1">
                        <h3 className="font-medium mb-2">{insight.title}</h3>
                        <p className="text-sm leading-relaxed">{insight.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {insights.recommendations && insights.recommendations.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h2>
              <div className="space-y-4">
                {insights.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-medium text-blue-900 mb-2">{recommendation.title}</h3>
                      <p className="text-sm text-blue-800 leading-relaxed">{recommendation.description}</p>
                      {recommendation.action && (
                        <p className="text-sm text-blue-700 mt-2 font-medium">
                          Action: {recommendation.action}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trends */}
          {insights.trends && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Health Trends</h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 leading-relaxed">{insights.trends}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!insights && !loading && !error && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Ready for AI Analysis</h3>
          <p className="text-gray-500 mb-6">
            Click the button above to generate personalized health insights based on your recent vitals data.
          </p>
        </div>
      )}
    </div>
  )
}

export default AIInsights 