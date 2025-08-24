# 🔧 Troubleshooting Guide - MadhumayMitra

This guide helps resolve common issues when setting up and running the MadhumayMitra diabetes health companion app.

## 🚨 Common Issues & Solutions

### 1. Database Initialization Errors

#### Issue: "Database handle is closed" or "SQLITE_MISUSE"
**Symptoms:**
- Error during `npm run init-db`
- Database tables not created properly
- Demo user not created

**Solutions:**
1. **Delete existing database file:**
   ```bash
   rm -rf server/data/
   npm run init-db
   ```

2. **Check file permissions:**
   ```bash
   ls -la server/data/
   chmod 755 server/data/
   ```

3. **Manual database reset:**
   ```bash
   cd server
   rm -f data/madhumaymitra.db
   node src/database/init.js
   ```

### 2. Port Already in Use

#### Issue: "EADDRINUSE: address already in use :::6000"
**Solutions:**
1. **Find and kill the process:**
   ```bash
   # On macOS/Linux
   lsof -ti:6000 | xargs kill -9
   
   # On Windows
   netstat -ano | findstr :6000
   taskkill /PID <PID> /F
   ```

2. **Change the port:**
   ```bash
   # Edit server/.env or set environment variable
   PORT=6001 npm run server:dev
   ```

### 3. Dependencies Installation Issues

#### Issue: "Cannot find module" or "npm install fails"
**Solutions:**
1. **Clear npm cache:**
   ```bash
   npm cache clean --force
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Use specific Node.js version:**
   ```bash
   # Install Node.js 18+ (recommended: 18.17.0 or later)
   node --version
   npm --version
   ```

3. **Install dependencies separately:**
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   ```

### 4. Frontend Build Issues

#### Issue: "Vite build fails" or "Tailwind CSS not working"
**Solutions:**
1. **Check PostCSS configuration:**
   ```bash
   cd client
   npm run build
   ```

2. **Verify Tailwind CSS:**
   ```bash
   cd client
   npx tailwindcss --help
   ```

3. **Clear build cache:**
   ```bash
   cd client
   rm -rf dist/ node_modules/.vite
   npm install
   ```

### 5. Authentication Issues

#### Issue: "Login fails" or "JWT errors"
**Solutions:**
1. **Check server environment:**
   ```bash
   cd server
   cp env.example .env
   # Edit .env with proper JWT_SECRET
   ```

2. **Verify database connection:**
   ```bash
   curl http://localhost:6000/api/health
   ```

3. **Check demo user exists:**
   ```bash
   # Use the demo account
   Email: demo@madhumaymitra.com
   Password: demo123
   ```

### 6. CORS Issues

#### Issue: "CORS error" or "Cross-origin request blocked"
**Solutions:**
1. **Check server CORS configuration:**
   ```bash
   # Verify server is running on port 6000
   curl -H "Origin: http://localhost:3000" http://localhost:6000/api/health
   ```

2. **Update CORS settings in server/.env:**
   ```env
   CORS_ORIGIN=http://localhost:3000
   ```

### 7. Performance Issues

#### Issue: "App is slow" or "Database queries are slow"
**Solutions:**
1. **Check database indexes:**
   ```bash
   cd server
   sqlite3 data/madhumaymitra.db ".indexes"
   ```

2. **Monitor server resources:**
   ```bash
   # Check memory and CPU usage
   top
   htop
   ```

## 🛠️ Manual Setup Steps

If the automated scripts fail, follow these manual steps:

### 1. Database Setup
```bash
cd server
mkdir -p data
node src/database/init.js
```

### 2. Server Setup
```bash
cd server
npm install
npm run dev
```

### 3. Client Setup
```bash
cd client
npm install
npm run dev
```

## 🔍 Debug Mode

Enable debug logging for more detailed error information:

### Server Debug
```bash
cd server
DEBUG=* npm run dev
```

### Client Debug
```bash
cd client
DEBUG=vite:* npm run dev
```

## 📱 Platform-Specific Issues

### macOS
- **Permission issues:** Use `sudo` for global npm installs
- **Port conflicts:** Check for AirPlay Receiver on port 5000

### Windows
- **Path issues:** Use Windows-style paths in .env files
- **Node.js installation:** Ensure Node.js is added to PATH

### Linux
- **File permissions:** Check directory and file permissions
- **Firewall:** Ensure ports 3000 and 6000 are open

## 📞 Getting Help

If you're still experiencing issues:

1. **Check the logs:**
   - Server console output
   - Browser developer console
   - Network tab for API calls

2. **Verify your setup:**
   - Node.js version (18+)
   - npm version (8+)
   - Available ports (3000, 6000)

3. **Create an issue:**
   - Include error messages
   - Specify your platform
   - Attach relevant logs

## 🎯 Quick Fix Commands

```bash
# Complete reset and restart
rm -rf node_modules server/node_modules client/node_modules
rm -rf server/data/
npm run install:all
npm run init-db
npm run dev
```

## ✅ Verification Checklist

After setup, verify these work:
- [ ] Database initialization completes without errors
- [ ] Server starts on port 6000
- [ ] Client starts on port 3000
- [ ] Login with demo account works
- [ ] Vitals logging functionality works
- [ ] Dashboard displays correctly
- [ ] Vitals history loads properly

---

**Need more help?** Check the main README.md or create an issue with detailed error information. 