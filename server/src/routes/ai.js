const express = require('express')
const router = express.Router()
const { body, validationResult } = require('express-validator')
const { GoogleGenerativeAI } = require('@google/generative-ai')

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'demo-key')
const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-pro' })

// AI Insights endpoint
router.post('/insights', [
  body('userId').isInt().withMessage('User ID must be a valid integer'),
  body('vitals').isArray().withMessage('Vitals must be a valid array'),
  body('vitals.*.blood_sugar').optional().isFloat().withMessage('Blood sugar must be a valid number'),
  body('vitals.*.blood_pressure_systolic').optional().isFloat().withMessage('Systolic BP must be a valid number'),
  body('vitals.*.blood_pressure_diastolic').optional().isFloat().withMessage('Diastolic BP must be a valid number'),
  body('vitals.*.weight').optional().isFloat().withMessage('Weight must be a valid number'),
  body('vitals.*.heart_rate').optional().isFloat().withMessage('Heart rate must be a valid number'),
  body('vitals.*.recorded_at').isISO8601().withMessage('Recorded date must be a valid ISO date')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      })
    }

    const { userId, vitals } = req.body

    if (!vitals || vitals.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No vitals data provided for analysis'
      })
    }

    // Check if Gemini API key is configured
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'demo-key') {
      // Fallback to local analysis if no API key
      const insights = await analyzeVitalsDataLocally(vitals)
      return res.json({
        success: true,
        insights,
        message: 'Local analysis completed (Gemini API not configured)'
      })
    }

    // Generate AI insights using Gemini
    const insights = await generateGeminiInsights(vitals)

    res.json({
      success: true,
      insights,
      message: 'AI insights generated successfully using Gemini'
    })

  } catch (error) {
    console.error('Error generating AI insights:', error)
    
    // Fallback to local analysis on error
    try {
      const fallbackInsights = await analyzeVitalsDataLocally(vitals)
      return res.json({
        success: true,
        insights: fallbackInsights,
        message: 'Fallback analysis completed due to AI service error'
      })
    } catch (fallbackError) {
      res.status(500).json({
        success: false,
        error: 'Failed to generate insights'
      })
    }
  }
})

// Generate insights using Gemini AI
async function generateGeminiInsights(vitals) {
  try {
    // Prepare the prompt for Gemini
    const prompt = createGeminiPrompt(vitals)
    
    // Generate content using Gemini
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    // Parse the Gemini response
    return parseGeminiResponse(text, vitals)
  } catch (error) {
    console.error('Gemini API error:', error)
    throw error
  }
}

// Create a comprehensive prompt for Gemini
function createGeminiPrompt(vitals) {
  const vitalsSummary = vitals.map(v => ({
    date: new Date(v.recorded_at).toLocaleDateString(),
    blood_sugar: v.blood_sugar ? `${v.blood_sugar} mg/dL` : 'Not recorded',
    blood_pressure: v.blood_pressure_systolic && v.blood_pressure_diastolic 
      ? `${v.blood_pressure_systolic}/${v.blood_pressure_diastolic} mmHg` 
      : 'Not recorded',
    weight: v.weight ? `${v.weight} kg` : 'Not recorded',
    heart_rate: v.heart_rate ? `${v.heart_rate} bpm` : 'Not recorded'
  }))

  return `You are a diabetes health expert AI assistant. Analyze the following vitals data and provide comprehensive health insights.

Patient Vitals Data (Last ${vitals.length} records):
${JSON.stringify(vitalsSummary, null, 2)}

Please provide a detailed analysis in the following JSON format:

{
  "summary": "A comprehensive 2-3 sentence summary of the patient's overall health status based on the vitals data",
  "keyInsights": [
    {
      "type": "improvement|warning|tip",
      "title": "Insight title",
      "description": "Detailed explanation of the insight"
    }
  ],
  "recommendations": [
    {
      "title": "Recommendation title",
      "description": "Detailed explanation of the recommendation",
      "action": "Specific action the patient should take"
    }
  ],
  "trends": "Analysis of trends in the data and what they indicate for the patient's health"
}

Focus on:
1. Blood sugar management and diabetes control
2. Blood pressure trends and cardiovascular health
3. Weight management and lifestyle factors
4. Heart rate patterns and fitness levels
5. Actionable recommendations for improvement
6. Positive reinforcement for good practices

Be encouraging but honest about areas that need attention. Use medical knowledge but remind patients to consult healthcare providers for serious concerns.`
}

// Parse Gemini's response into structured insights
function parseGeminiResponse(text, vitals) {
  try {
    // Try to extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return {
        summary: parsed.summary || 'Analysis completed successfully',
        keyInsights: parsed.keyInsights || [],
        recommendations: parsed.recommendations || [],
        trends: parsed.trends || 'Trend analysis completed'
      }
    }
    
    // Fallback if JSON parsing fails
    return {
      summary: text.substring(0, 200) + '...',
      keyInsights: [{
        type: 'tip',
        title: 'AI Analysis Complete',
        description: 'Your vitals have been analyzed. Please review the summary above.'
      }],
      recommendations: [{
        title: 'Continue Monitoring',
        description: 'Keep tracking your vitals regularly for ongoing health insights.',
        action: 'Log vitals daily and review trends weekly'
      }],
      trends: 'AI analysis completed. Review the insights above for personalized recommendations.'
    }
  } catch (error) {
    console.error('Error parsing Gemini response:', error)
    // Return fallback insights
    return analyzeVitalsDataLocally(vitals)
  }
}

// Fallback local analysis function
async function analyzeVitalsDataLocally(vitals) {
  try {
    // Calculate basic statistics
    const stats = calculateVitalsStats(vitals)
    
    // Generate insights based on the data
    const insights = generateInsightsFromStats(stats, vitals)
    
    return insights
  } catch (error) {
    console.error('Error in local analysis:', error)
    throw error
  }
}

// Calculate statistics from vitals data
function calculateVitalsStats(vitals) {
  const stats = {
    bloodSugar: { values: [], avg: 0, min: 0, max: 0, trend: 'stable' },
    bloodPressure: { systolic: [], diastolic: [], avgSystolic: 0, avgDiastolic: 0, trend: 'stable' },
    weight: { values: [], avg: 0, min: 0, max: 0, trend: 'stable' },
    heartRate: { values: [], avg: 0, min: 0, max: 0, trend: 'stable' },
    totalRecords: vitals.length,
    dateRange: {
      start: new Date(Math.min(...vitals.map(v => new Date(v.recorded_at)))),
      end: new Date(Math.max(...vitals.map(v => new Date(v.recorded_at))))
    }
  }

  // Process blood sugar data
  const bloodSugarValues = vitals.filter(v => v.blood_sugar).map(v => v.blood_sugar)
  if (bloodSugarValues.length > 0) {
    stats.bloodSugar.values = bloodSugarValues
    stats.bloodSugar.avg = bloodSugarValues.reduce((a, b) => a + b, 0) / bloodSugarValues.length
    stats.bloodSugar.min = Math.min(...bloodSugarValues)
    stats.bloodSugar.max = Math.max(...bloodSugarValues)
    stats.bloodSugar.trend = calculateTrend(bloodSugarValues)
  }

  // Process blood pressure data
  const bpData = vitals.filter(v => v.blood_pressure_systolic && v.blood_pressure_diastolic)
  if (bpData.length > 0) {
    stats.bloodPressure.systolic = bpData.map(v => v.blood_pressure_systolic)
    stats.bloodPressure.diastolic = bpData.map(v => v.blood_pressure_diastolic)
    stats.bloodPressure.avgSystolic = stats.bloodPressure.systolic.reduce((a, b) => a + b, 0) / stats.bloodPressure.systolic.length
    stats.bloodPressure.avgDiastolic = stats.bloodPressure.diastolic.reduce((a, b) => a + b, 0) / stats.bloodPressure.diastolic.length
    stats.bloodPressure.trend = calculateTrend(stats.bloodPressure.systolic)
  }

  // Process weight data
  const weightValues = vitals.filter(v => v.weight).map(v => v.weight)
  if (weightValues.length > 0) {
    stats.weight.values = weightValues
    stats.weight.avg = weightValues.reduce((a, b) => a + b, 0) / weightValues.length
    stats.weight.min = Math.min(...weightValues)
    stats.weight.max = Math.max(...weightValues)
    stats.weight.trend = calculateTrend(weightValues)
  }

  // Process heart rate data
  const heartRateValues = vitals.filter(v => v.heart_rate).map(v => v.heart_rate)
  if (heartRateValues.length > 0) {
    stats.heartRate.values = heartRateValues
    stats.heartRate.avg = heartRateValues.reduce((a, b) => a + b, 0) / heartRateValues.length
    stats.heartRate.min = Math.min(...heartRateValues)
    stats.heartRate.max = Math.max(...heartRateValues)
    stats.heartRate.trend = calculateTrend(heartRateValues)
  }

  return stats
}

// Calculate trend (increasing, decreasing, or stable)
function calculateTrend(values) {
  if (values.length < 2) return 'stable'
  
  const firstHalf = values.slice(0, Math.ceil(values.length / 2))
  const secondHalf = values.slice(Math.ceil(values.length / 2))
  
  const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length
  const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length
  
  const difference = secondAvg - firstAvg
  const threshold = (firstAvg + secondAvg) / 2 * 0.05 // 5% threshold
  
  if (Math.abs(difference) < threshold) return 'stable'
  return difference > 0 ? 'increasing' : 'decreasing'
}

// Generate insights based on calculated statistics
function generateInsightsFromStats(stats, vitals) {
  const insights = {
    summary: '',
    keyInsights: [],
    recommendations: [],
    trends: ''
  }

  // Generate overall summary
  insights.summary = generateOverallSummary(stats)
  
  // Generate key insights
  insights.keyInsights = generateKeyInsights(stats)
  
  // Generate recommendations
  insights.recommendations = generateRecommendations(stats)
  
  // Generate trends analysis
  insights.trends = generateTrendsAnalysis(stats, vitals)

  return insights
}

// Generate overall health summary
function generateOverallSummary(stats) {
  let summary = `Based on your last ${stats.totalRecords} vitals records, `
  
  const days = Math.ceil((stats.dateRange.end - stats.dateRange.start) / (1000 * 60 * 60 * 24))
  summary += `spanning ${days} days, `
  
  let healthScore = 0
  let totalMetrics = 0
  
  // Blood sugar analysis
  if (stats.bloodSugar.values.length > 0) {
    totalMetrics++
    if (stats.bloodSugar.avg >= 70 && stats.bloodSugar.avg <= 180) {
      healthScore += 1
      summary += 'your blood sugar levels are generally within normal range. '
    } else if (stats.bloodSugar.avg < 70) {
      summary += 'your blood sugar levels are consistently low, which requires attention. '
    } else {
      summary += 'your blood sugar levels are elevated and need monitoring. '
    }
  }
  
  // Blood pressure analysis
  if (stats.bloodPressure.systolic.length > 0) {
    totalMetrics++
    if (stats.bloodPressure.avgSystolic <= 140 && stats.bloodPressure.avgDiastolic <= 90) {
      healthScore += 1
      summary += 'Your blood pressure readings are in the healthy range. '
    } else {
      summary += 'Your blood pressure readings are elevated and should be discussed with your healthcare provider. '
    }
  }
  
  // Weight analysis
  if (stats.weight.values.length > 0) {
    totalMetrics++
    if (stats.weight.trend === 'stable') {
      healthScore += 1
      summary += 'Your weight has remained stable. '
    } else if (stats.weight.trend === 'decreasing') {
      summary += 'You\'ve shown a positive trend in weight management. '
    } else {
      summary += 'Your weight has been increasing, which may need attention. '
    }
  }
  
  // Heart rate analysis
  if (stats.heartRate.values.length > 0) {
    totalMetrics++
    if (stats.heartRate.avg >= 60 && stats.heartRate.avg <= 100) {
      healthScore += 1
      summary += 'Your heart rate is within normal limits. '
    } else {
      summary += 'Your heart rate readings are outside the normal range and should be monitored. '
    }
  }
  
  const healthPercentage = totalMetrics > 0 ? Math.round((healthScore / totalMetrics) * 100) : 0
  summary += `Overall, your health metrics show a ${healthPercentage}% compliance with recommended ranges.`
  
  return summary
}

// Generate key insights
function generateKeyInsights(stats) {
  const insights = []
  
  // Blood sugar insights
  if (stats.bloodSugar.values.length > 0) {
    if (stats.bloodSugar.avg > 180) {
      insights.push({
        type: 'warning',
        title: 'Elevated Blood Sugar',
        description: `Your average blood sugar of ${stats.bloodSugar.avg.toFixed(0)} mg/dL is above the recommended range. This may indicate the need for dietary adjustments or medication review.`
      })
    } else if (stats.bloodSugar.avg < 70) {
      insights.push({
        type: 'warning',
        title: 'Low Blood Sugar',
        description: `Your average blood sugar of ${stats.bloodSugar.avg.toFixed(0)} mg/dL is below the recommended range. This could lead to hypoglycemia and requires immediate attention.`
      })
    } else {
      insights.push({
        type: 'improvement',
        title: 'Good Blood Sugar Control',
        description: `Your blood sugar levels are well-managed with an average of ${stats.bloodSugar.avg.toFixed(0)} mg/dL. Keep up the good work!`
      })
    }
  }
  
  // Blood pressure insights
  if (stats.bloodPressure.systolic.length > 0) {
    if (stats.bloodPressure.avgSystolic > 140 || stats.bloodPressure.avgDiastolic > 90) {
      insights.push({
        type: 'warning',
        title: 'High Blood Pressure',
        description: `Your average blood pressure of ${stats.bloodPressure.avgSystolic.toFixed(0)}/${stats.bloodPressure.avgDiastolic.toFixed(0)} is elevated. Consider lifestyle modifications and consult your doctor.`
      })
    } else {
      insights.push({
        type: 'improvement',
        title: 'Healthy Blood Pressure',
        description: `Your blood pressure is well-controlled at ${stats.bloodPressure.avgSystolic.toFixed(0)}/${stats.bloodPressure.avgDiastolic.toFixed(0)}. Continue maintaining this healthy range.`
      })
    }
  }
  
  // Weight insights
  if (stats.weight.values.length > 0) {
    const weightChange = stats.weight.max - stats.weight.min
    if (weightChange > 2) {
      insights.push({
        type: 'tip',
        title: 'Weight Fluctuation',
        description: `Your weight has varied by ${weightChange.toFixed(1)} kg over this period. This could be due to fluid retention, dietary changes, or other factors.`
      })
    }
  }
  
  // Heart rate insights
  if (stats.heartRate.values.length > 0) {
    if (stats.heartRate.avg > 100) {
      insights.push({
        type: 'warning',
        title: 'Elevated Heart Rate',
        description: `Your average heart rate of ${stats.heartRate.avg.toFixed(0)} bpm is above normal. This may indicate stress, dehydration, or other health concerns.`
      })
    } else if (stats.heartRate.avg < 60) {
      insights.push({
        type: 'tip',
        title: 'Low Heart Rate',
        description: `Your average heart rate of ${stats.heartRate.avg.toFixed(0)} bpm is below normal. This could be normal for athletes but should be discussed with your doctor.`
      })
    }
  }
  
  return insights
}

// Generate recommendations
function generateRecommendations(stats) {
  const recommendations = []
  
  // General recommendations
  recommendations.push({
    title: 'Regular Monitoring',
    description: 'Continue tracking your vitals regularly to maintain good health awareness.',
    action: 'Log vitals at least once daily'
  })
  
  // Blood sugar recommendations
  if (stats.bloodSugar.values.length > 0) {
    if (stats.bloodSugar.avg > 180) {
      recommendations.push({
        title: 'Blood Sugar Management',
        description: 'Focus on carbohydrate counting, regular exercise, and medication adherence.',
        action: 'Consult with your diabetes educator about meal planning'
      })
    }
  }
  
  // Blood pressure recommendations
  if (stats.bloodPressure.systolic.length > 0) {
    if (stats.bloodPressure.avgSystolic > 140) {
      recommendations.push({
        title: 'Blood Pressure Control',
        description: 'Reduce sodium intake, increase physical activity, and manage stress.',
        action: 'Consider DASH diet and stress management techniques'
      })
    }
  }
  
  // Weight recommendations
  if (stats.weight.values.length > 0) {
    if (stats.weight.trend === 'increasing') {
      recommendations.push({
        title: 'Weight Management',
        description: 'Focus on portion control, regular exercise, and balanced nutrition.',
        action: 'Set up a consultation with a nutritionist'
      })
    }
  }
  
  return recommendations
}

// Generate trends analysis
function generateTrendsAnalysis(stats, vitals) {
  let trends = 'Trend Analysis: '
  
  const trendsData = []
  
  if (stats.bloodSugar.trend !== 'stable') {
    trendsData.push(`Blood sugar is ${stats.bloodSugar.trend}`)
  }
  if (stats.bloodPressure.trend !== 'stable') {
    trendsData.push(`Blood pressure is ${stats.bloodPressure.trend}`)
  }
  if (stats.weight.trend !== 'stable') {
    trendsData.push(`Weight is ${stats.weight.trend}`)
  }
  if (stats.heartRate.trend !== 'stable') {
    trendsData.push(`Heart rate is ${stats.heartRate.trend}`)
  }
  
  if (trendsData.length === 0) {
    trends += 'All your health metrics have remained stable over this period, which is excellent for long-term health management.'
  } else {
    trends += trendsData.join(', ') + '. '
    trends += 'Monitoring these trends helps identify patterns that may require lifestyle adjustments or medical intervention.'
  }
  
  return trends
}

module.exports = router 