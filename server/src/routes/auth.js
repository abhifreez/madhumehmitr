const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const router = express.Router();

// Database connection
const dbPath = path.join(__dirname, '../../data/madhumaymitra.db');
const db = new sqlite3.Database(dbPath);

// Validation rules for login
const loginValidation = [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// POST /api/auth/login - User login
router.post('/login', loginValidation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  
  const { email, password } = req.body;
  
  db.get(
    'SELECT * FROM users WHERE email = ?',
    [email],
    async (err, user) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Login failed' });
      }
      
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      
      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      
      // Remove password from response
      const { password_hash, ...userWithoutPassword } = user;
      
      res.json({
        success: true,
        message: 'Login successful',
        user: userWithoutPassword
      });
    }
  );
});

// GET /api/auth/profile - Get user profile
router.get('/profile', (req, res) => {
  const { userId } = req.query;
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID required' });
  }
  
  db.get(
    'SELECT id, email, first_name, last_name, diabetes_type, diagnosis_date, created_at FROM users WHERE id = ?',
    [userId],
    (err, user) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to fetch profile' });
      }
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json({
        success: true,
        data: user
      });
    }
  );
});

// POST /api/auth/register - User registration
router.post('/register', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('first_name').notEmpty().withMessage('First name is required'),
  body('last_name').notEmpty().withMessage('Last name is required'),
  body('diabetes_type').optional().isIn(['Type 1', 'Type 2', 'Gestational', 'Other']).withMessage('Invalid diabetes type'),
  body('diagnosis_date').optional().isISO8601().withMessage('Invalid diagnosis date')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  
  const { email, password, first_name, last_name, diabetes_type, diagnosis_date } = req.body;
  
  // Check if user already exists
  db.get('SELECT id FROM users WHERE email = ?', [email], (err, existingUser) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Registration failed' });
    }
    
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }
    
    // Hash password
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        console.error('Password hashing error:', err);
        return res.status(500).json({ error: 'Registration failed' });
      }
      
      // Insert new user
      const query = `
        INSERT INTO users (email, password_hash, first_name, last_name, diabetes_type, diagnosis_date)
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      
      const params = [
        email,
        hashedPassword,
        first_name,
        last_name,
        diabetes_type || null,
        diagnosis_date || null
      ];
      
      db.run(query, params, function(err) {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Registration failed' });
        }
        
        // Fetch the created user
        db.get('SELECT id, email, first_name, last_name, diabetes_type, diagnosis_date, created_at FROM users WHERE id = ?', [this.lastID], (err, user) => {
          if (err) {
            console.error('Error fetching created user:', err);
          }
          
          res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: user
          });
        });
      });
    });
  });
});

module.exports = router; 