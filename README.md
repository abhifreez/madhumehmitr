# 🏥 MadhumayMitra - Diabetes Health Companion

**MadhumayMitra** is an AI-powered diabetes health companion web application that helps patients manage their condition through intelligent features and comprehensive health tracking.

## ✨ Features

### 🎯 Core Functionality
- **📊 Log Vitals** - Track blood sugar, blood pressure, weight, and heart rate with date/time
- **📈 Health Dashboard** - Visual overview of your health metrics and trends
- **📋 Vitals History** - Complete history with search, filtering, and management
- **👤 User Profile** - Personal information and account settings
- **🔐 Secure Authentication** - JWT-based user authentication system

### 🚀 Coming Soon
- **🤖 AI Workout Planner** - Personalized exercise routines
- **🍽️ AI Recipe Suggester** - Diabetes-friendly meal suggestions
- **📝 Symptom Logger** - Track daily symptoms and patterns
- **👨‍⚕️ Doctor Connection Hub** - Connect with healthcare providers
- **🧠 AI Health Analysis** - Intelligent health insights and recommendations
- **📱 Meal Logger** - Food intake tracking with nutritional analysis
- **❓ Doctor Prep Assistant** - AI-generated question lists for visits

### 🤖 AI Insights Feature (New!)
- **📊 Health Data Analysis** - AI-powered analysis of your last 10 vitals records
- **💡 Personalized Recommendations** - Get actionable health advice based on your data
- **📈 Trend Analysis** - Understand patterns in your health metrics
- **🎯 Smart Insights** - Identify areas for improvement and celebrate progress

## 🏗️ Architecture

### Frontend
- **React 18** with TypeScript support
- **Tailwind CSS** for modern, responsive design
- **React Router** for navigation
- **React Hook Form** for form management
- **Axios** for API communication
- **Lucide React** for beautiful icons

### Backend
- **Node.js** with Express framework
- **SQLite3** for lightweight, portable database
- **JWT** for secure authentication
- **Express Validator** for input validation
- **Helmet** for security headers
- **CORS** for cross-origin requests

### Database Schema
```sql
-- Users table for authentication and profile data
-- Vitals table for health metrics tracking
-- Indexes for optimal query performance
-- Foreign key relationships for data integrity
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/madhumaymitra.git
cd madhumaymitra
```

2. **Install dependencies**
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

3. **Environment Setup**
```bash
# Copy environment file
cd ../server
cp env.example .env

# Edit .env file with your configuration
# Add your Gemini API key for AI Insights feature
GEMINI_API_KEY=your-actual-gemini-api-key
```

4. **Database Setup**
```bash
cd server
npm run db:init
```

5. **Start the application**
```bash
# Start server (from server directory)
npm run dev

# Start client (from client directory, in new terminal)
cd ../client
npm run dev
```

### AI Insights Setup

To enable the AI Insights feature:

1. **Get Gemini API Key**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy the key to your `.env` file

2. **Configure Environment**
   ```bash
   # In server/.env
   GEMINI_API_KEY=your-gemini-api-key-here
   GEMINI_MODEL=gemini-pro
   ```

3. **Restart Server**
   - The AI Insights feature will be automatically available

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

### 5. Demo Account
Use the pre-configured demo account to explore the app:
- **Email**: demo@madhumaymitra.com
- **Password**: demo123

## 📁 Project Structure

```
MadhumayMitra/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Route components
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API calls
│   │   ├── utils/         # Helper functions
│   │   ├── types/         # TypeScript definitions
│   │   └── styles/        # Global styles
│   ├── public/            # Static assets
│   └── package.json
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── controllers/   # Route handlers
│   │   ├── models/        # Database schemas
│   │   ├── routes/        # API endpoints
│   │   ├── middleware/    # Auth & validation
│   │   ├── services/      # Business logic
│   │   └── utils/         # Helper functions
│   ├── data/              # SQLite database files
│   └── package.json
├── shared/                 # Shared types & utilities
├── docs/                   # Documentation
└── README.md
```

## 🔧 Development

### Available Scripts

#### Root Level
```bash
npm run dev              # Start both frontend and backend
npm run server:dev       # Start only backend server
npm run client:dev       # Start only frontend client
npm run install:all      # Install all dependencies
npm run init-db          # Initialize database
```

#### Server
```bash
cd server
npm run dev              # Start with nodemon (development)
npm start                # Start production server
npm run init-db          # Initialize database
```

#### Client
```bash
cd client
npm run dev              # Start Vite dev server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run ESLint
```

### Environment Configuration

Copy the example environment file and configure your settings:

```bash
cd server
cp env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key
DB_PATH=./data/madhumaymitra.db
```

### Database Management

The SQLite database is automatically created in `server/data/` when you run `npm run init-db`. This will:

1. Create the database file
2. Set up all required tables
3. Insert sample data
4. Create a demo user account

### API Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

#### Vitals
- `GET /api/vitals` - Get user vitals with filtering
- `POST /api/vitals` - Create new vital record
- `GET /api/vitals/:id` - Get specific vital record
- `PUT /api/vitals/:id` - Update vital record
- `DELETE /api/vitals/:id` - Delete vital record
- `GET /api/vitals/summary` - Get vitals summary

## 🎨 Design System

### Color Palette
- **Primary**: Medical Blue (#2563EB)
- **Health**: Success Green (#22C55E)
- **Warning**: Caution Orange (#F59E0B)
- **Danger**: Alert Red (#EF4444)
- **Neutral**: Clean Grays (#F9FAFB to #111827)

### Typography
- **Font Family**: Inter (Google Fonts)
- **Responsive Design**: Mobile-first approach
- **Accessibility**: WCAG 2.1 AA compliant

### Components
- **Modular Design**: One component per file
- **Reusable UI**: Consistent design patterns
- **Responsive Layout**: Works on all device sizes
- **Interactive Elements**: Hover effects and animations

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt with salt rounds
- **Input Validation** - Express validator middleware
- **Security Headers** - Helmet.js protection
- **CORS Configuration** - Controlled cross-origin access
- **SQL Injection Protection** - Parameterized queries

## 📱 Responsive Design

The application is built with a mobile-first approach and includes:

- **Mobile Navigation** - Bottom tab navigation
- **Desktop Sidebar** - Left sidebar navigation
- **Responsive Grids** - Adaptive layouts for all screen sizes
- **Touch-Friendly** - Optimized for mobile devices
- **Progressive Web App** - PWA capabilities

## 🧪 Testing

### Frontend Testing
```bash
cd client
npm run lint             # ESLint code quality check
```

### Backend Testing
```bash
cd server
npm test                 # Run test suite (when implemented)
```

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd client
npm run build

# Start production server
cd ../server
npm start
```

### Environment Variables
Set production environment variables:
```env
NODE_ENV=production
PORT=5000
JWT_SECRET=your-production-secret
DB_PATH=/path/to/production/database.db
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow the existing code structure
- Use meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed
- Follow the established naming conventions

## 📋 Roadmap

### Phase 1: Foundation ✅
- [x] Project setup and configuration
- [x] Basic authentication system
- [x] Core UI components and design system
- [x] Database schema design
- [x] Vitals logging system

### Phase 2: Core Features 🚧
- [x] User dashboard and navigation
- [x] Vitals logging system
- [x] Basic meal logging
- [ ] Symptom tracking
- [ ] Health insights

### Phase 3: AI Integration 📅
- [ ] Gemini AI API integration
- [ ] AI workout planner
- [ ] Recipe suggester
- [ ] Health analysis engine

### Phase 4: Advanced Features 📅
- [ ] Doctor prep assistant
- [ ] Advanced analytics
- [ ] Reminder system
- [ ] Data visualization

### Phase 5: Polish & Testing 📅
- [ ] UI/UX improvements
- [ ] Performance optimization
- [ ] Comprehensive testing
- [ ] Deployment preparation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Review the documentation
3. Create a new issue with detailed information

## 🙏 Acknowledgments

- **React Team** - For the amazing frontend framework
- **Tailwind CSS** - For the utility-first CSS framework
- **Express.js** - For the robust backend framework
- **SQLite** - For the lightweight database solution
- **Lucide** - For the beautiful icon set

---

**Made with ❤️ for the diabetes community**

*MadhumayMitra - Your trusted health companion* 