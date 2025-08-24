import { useState, useEffect } from 'react'
import { Calendar, Search, Filter, Trash2, Edit, Eye } from 'lucide-react'
import { apiClient, API_ENDPOINTS } from '../config/api'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const VitalsHistory = ({ user }) => {
  const [vitals, setVitals] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('all')
  const [selectedVital, setSelectedVital] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [vitalToDelete, setVitalToDelete] = useState(null)

  useEffect(() => {
    fetchVitals()
  }, [user.id, dateFilter])

  const fetchVitals = async () => {
    try {
      setLoading(true)
      let url = `${API_ENDPOINTS.VITALS.BASE}?userId=${user.id}&limit=100`
      
      if (dateFilter !== 'all') {
        const today = new Date()
        let startDate, endDate
        
        switch (dateFilter) {
          case 'today':
            startDate = format(today, 'yyyy-MM-dd')
            endDate = format(today, 'yyyy-MM-dd')
            break
          case 'week':
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
            startDate = format(weekAgo, 'yyyy-MM-dd')
            endDate = format(today, 'yyyy-MM-dd')
            break
          case 'month':
            const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
            startDate = format(monthAgo, 'yyyy-MM-dd')
            endDate = format(today, 'yyyy-MM-dd')
            break
        }
        
        if (startDate && endDate) {
          url += `&start_date=${startDate}&end_date=${endDate}`
        }
      }
      
      const response = await apiClient.get(url)
      if (response.data.success) {
        setVitals(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching vitals:', error)
      toast.error('Failed to fetch vitals history')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (vitalId) => {
    try {
      const response = await apiClient.delete(`${API_ENDPOINTS.VITALS.BASE}/${vitalId}?userId=${user.id}`)
      if (response.data.success) {
        toast.success('Vital record deleted successfully')
        setVitals(vitals.filter(v => v.id !== vitalId))
        setShowDeleteModal(false)
        setVitalToDelete(null)
      }
    } catch (error) {
      console.error('Error deleting vital:', error)
      toast.error('Failed to delete vital record')
    }
  }

  const filteredVitals = vitals.filter(vital => {
    const matchesSearch = searchTerm === '' || 
      vital.blood_sugar?.toString().includes(searchTerm) ||
      vital.blood_pressure_systolic?.toString().includes(searchTerm) ||
      vital.blood_pressure_diastolic?.toString().includes(searchTerm) ||
      vital.weight?.toString().includes(searchTerm) ||
      vital.heart_rate?.toString().includes(searchTerm) ||
      format(new Date(vital.recorded_at), 'MMM dd, yyyy').toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesSearch
  })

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vitals History</h1>
          <p className="text-gray-600">Track your health journey over time</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <span className="text-sm text-gray-500">
            Total Records: {vitals.length}
          </span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Date Filter */}
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>

          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search vitals..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Vitals Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Blood Sugar
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Blood Pressure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Weight
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Heart Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredVitals.length > 0 ? (
                filteredVitals.map((vital) => (
                  <tr key={vital.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {format(new Date(vital.recorded_at), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {vital.blood_sugar ? (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-900">{vital.blood_sugar} mg/dL</span>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getHealthStatus(vital.blood_sugar, 'blood_sugar').bgColor} ${getHealthStatus(vital.blood_sugar, 'blood_sugar').color}`}>
                            {getHealthStatus(vital.blood_sugar, 'blood_sugar').status}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {vital.blood_pressure_systolic && vital.blood_pressure_diastolic ? (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-900">
                            {vital.blood_pressure_systolic}/{vital.blood_pressure_diastolic}
                          </span>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getHealthStatus(vital.blood_pressure_systolic, 'blood_pressure').bgColor} ${getHealthStatus(vital.blood_pressure_systolic, 'blood_pressure').color}`}>
                            {getHealthStatus(vital.blood_pressure_systolic, 'blood_pressure').status}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {vital.weight ? `${vital.weight} kg` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {vital.heart_rate ? (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-900">{vital.heart_rate} bpm</span>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getHealthStatus(vital.heart_rate, 'heart_rate').bgColor} ${getHealthStatus(vital.heart_rate, 'heart_rate').color}`}>
                            {getHealthStatus(vital.heart_rate, 'heart_rate').status}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedVital(vital)}
                          className="text-primary-600 hover:text-primary-900 p-1 rounded"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            // Edit functionality would go here
                            toast.info('Edit functionality coming soon!')
                          }}
                          className="text-warning-600 hover:text-warning-900 p-1 rounded"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setVitalToDelete(vital)
                            setShowDeleteModal(true)
                          }}
                          className="text-danger-600 hover:text-danger-900 p-1 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || dateFilter !== 'all' ? 'No vitals match your filters' : 'No vitals recorded yet'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vital Detail Modal */}
      {selectedVital && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Vital Details</h3>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">Date & Time:</span>
                <p className="text-sm text-gray-900">
                  {format(new Date(selectedVital.recorded_at), 'PPP p')}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Blood Sugar:</span>
                <p className="text-sm text-gray-900">
                  {selectedVital.blood_sugar ? `${selectedVital.blood_sugar} mg/dL` : 'Not recorded'}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Blood Pressure:</span>
                <p className="text-sm text-gray-900">
                  {selectedVital.blood_pressure_systolic && selectedVital.blood_pressure_diastolic 
                    ? `${selectedVital.blood_pressure_systolic}/${selectedVital.blood_pressure_diastolic} mmHg` 
                    : 'Not recorded'}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Weight:</span>
                <p className="text-sm text-gray-900">
                  {selectedVital.weight ? `${selectedVital.weight} kg` : 'Not recorded'}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Heart Rate:</span>
                <p className="text-sm text-gray-900">
                  {selectedVital.heart_rate ? `${selectedVital.heart_rate} bpm` : 'Not recorded'}
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedVital(null)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && vitalToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Vital Record</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the vital record from{' '}
              {format(new Date(vitalToDelete.recorded_at), 'PPP')}? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setVitalToDelete(null)
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(vitalToDelete.id)}
                className="px-4 py-2 bg-danger-600 text-white rounded-md hover:bg-danger-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default VitalsHistory 