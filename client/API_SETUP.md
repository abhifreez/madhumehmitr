# API Configuration Setup

This document explains how to configure the API base URL for different environments.

## Environment Variables

Create a `.env` file in the `client` directory with the following variables:

```bash
# Development (Local)
VITE_API_BASE_URL=http://localhost:8000

# Staging
VITE_API_BASE_URL=https://staging-api.madhumaymitra.com

# Production
VITE_API_BASE_URL=https://api.madhumaymitra.com
```

## How It Works

1. **Environment Detection**: The app automatically detects the environment and uses the appropriate API URL
2. **Fallback**: If no environment variable is set, it defaults to `http://localhost:8000`
3. **Centralized Configuration**: All API calls use the centralized configuration from `src/config/api.js`

## Files Updated

- ✅ `src/config/api.js` - Centralized API configuration
- ✅ `src/pages/Dashboard.jsx` - Uses centralized API config
- ✅ `src/pages/VitalsLog.jsx` - Uses centralized API config  
- ✅ `src/pages/VitalsHistory.jsx` - Uses centralized API config
- ✅ `src/hooks/useAuth.js` - Uses centralized API config

## Benefits

1. **Environment Flexibility**: Easy to switch between dev/staging/production
2. **No Hardcoded URLs**: All API calls use environment variables
3. **Centralized Management**: Single place to update API configuration
4. **Automatic Auth**: Request interceptors automatically add authentication headers
5. **Error Handling**: Centralized error handling for unauthorized requests

## Deployment

When deploying to different environments:

1. **Development**: Use localhost URL
2. **Staging**: Use staging API URL
3. **Production**: Use production API URL

The app will automatically use the correct API endpoint based on the environment variable. 