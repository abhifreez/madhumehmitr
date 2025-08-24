import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Calendar, Save, TrendingUp, Heart, Scale, Activity } from 'lucide-react'
import { apiClient, API_ENDPOINTS } from '../config/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const VitalsLog = ({ user }) => {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm()

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      
      // Format the date for the API
      const formattedDate = format(selectedDate, 'yyyy-MM-dd HH:mm:ss')
      
      const vitalData = {
        userId: user.id,
        blood_sugar: data.blood_sugar ? parseFloat(data.blood_sugar) : null,
        blood_pressure_systolic: data.blood_pressure_systolic ? parseInt(data.blood_pressure_systolic) : null,
        blood_pressure_diastolic: data.blood_pressure_diastolic ? parseInt(data.blood_pressure_diastolic) : null,
        weight: data.weight ? parseFloat(data.weight) : null,
        heart_rate: data.heart_rate ? parseInt(data.heart_rate) : null,
        recorded_at: formattedDate
      }

      const response = await apiClient.post(API_ENDPOINTS.VITALS.BASE, vitalData)
      
      if (response.data.success) {
        toast.success('Vitals logged successfully!')
        reset()
        // You could redirect to history or dashboard here
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to log vitals'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDateChange = (e) => {
    const date = new Date(e.target.value)
    setSelectedDate(date)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg">
            <TrendingUp className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Log Your Vitals</h1>
            <p className="text-gray-600">Track your daily health metrics</p>
          </div>
        </div>

        {/* Date Selection */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline w-4 h-4 mr-2" />
            Date & Time
          </label>
          <input
            type="datetime-local"
            value={format(selectedDate, "yyyy-MM-dd'T'HH:mm")}
            onChange={handleDateChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Blood Sugar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Activity className="inline w-4 h-4 mr-2" />
              Blood Sugar (mg/dL)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="1000"
              placeholder="e.g., 120"
              {...register('blood_sugar', {
                min: { value: 0, message: 'Blood sugar must be positive' },
                max: { value: 1000, message: 'Blood sugar must be less than 1000' }
              })}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                errors.blood_sugar ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.blood_sugar && (
              <p className="mt-1 text-sm text-red-600">{errors.blood_sugar.message}</p>
            )}
          </div>

          {/* Blood Pressure */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Heart className="inline w-4 h-4 mr-2" />
                Systolic BP (mmHg)
              </label>
              <input
                type="number"
                min="50"
                max="300"
                placeholder="e.g., 120"
                {...register('blood_pressure_systolic', {
                  min: { value: 50, message: 'Systolic BP must be at least 50' },
                  max: { value: 300, message: 'Systolic BP must be less than 300' }
                })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  errors.blood_pressure_systolic ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.blood_pressure_systolic && (
                <p className="mt-1 text-sm text-red-600">{errors.blood_pressure_systolic.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Heart className="inline w-4 h-4 mr-2" />
                Diastolic BP (mmHg)
              </label>
              <input
                type="number"
                min="30"
                max="200"
                placeholder="e.g., 80"
                {...register('blood_pressure_diastolic', {
                  min: { value: 30, message: 'Diastolic BP must be at least 30' },
                  max: { value: 200, message: 'Diastolic BP must be less than 200' }
                })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  errors.blood_pressure_diastolic ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.blood_pressure_diastolic && (
                <p className="mt-1 text-sm text-red-600">{errors.blood_pressure_diastolic.message}</p>
              )}
            </div>
          </div>

          {/* Weight */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Scale className="inline w-4 h-4 mr-2" />
              Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              min="20"
              max="500"
              placeholder="e.g., 70.5"
              {...register('weight', {
                min: { value: 20, message: 'Weight must be at least 20 kg' },
                max: { value: 500, message: 'Weight must be less than 500 kg' }
              })}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                errors.weight ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.weight && (
              <p className="mt-1 text-sm text-red-600">{errors.weight.message}</p>
            )}
          </div>

          {/* Heart Rate */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Heart className="inline w-4 h-4 mr-2" />
              Heart Rate (bpm)
            </label>
            <input
              type="number"
              min="30"
              max="250"
              placeholder="e.g., 72"
              {...register('heart_rate', {
                min: { value: 30, message: 'Heart rate must be at least 30 bpm' },
                max: { value: 250, message: 'Heart rate must be less than 250 bpm' }
              })}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                errors.heart_rate ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.heart_rate && (
              <p className="mt-1 text-sm text-red-600">{errors.heart_rate.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center px-4 py-3 bg-primary-600 text-white font-medium rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </div>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Log Vitals
                </>
              )}
            </button>
          </div>
        </form>

        {/* Quick Tips */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm font-medium text-blue-800 mb-2">💡 Quick Tips</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Log your vitals at the same time each day for consistency</li>
            <li>• Take blood pressure readings after 5 minutes of rest</li>
            <li>• Weigh yourself in the morning before eating</li>
            <li>• Check blood sugar before meals and 2 hours after</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default VitalsLog 