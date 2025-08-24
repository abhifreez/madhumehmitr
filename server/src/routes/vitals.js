const express = require('express');
const { body, validationResult } = require('express-validator');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const router = express.Router();

// Database connection
const dbPath = path.join(__dirname, '../../data/madhumaymitra.db');
const db = new sqlite3.Database(dbPath);

// Middleware to check if user is authenticated
const authenticateUser = (req, res, next) => {
  // For demo purposes, we'll use a simple user ID from query params
  // In production, this would be JWT token validation
  const userId = req.query.userId || req.body.userId;
  
  if (!userId) {
    return res.status(401).json({ error: 'User ID required' });
  }
  
  req.userId = parseInt(userId);
  next();
};

// Validation rules for vitals
const vitalsValidation = [
  body('blood_sugar').optional().isFloat({ min: 0, max: 1000 }).withMessage('Blood sugar must be between 0-1000'),
  body('blood_pressure_systolic').optional().isInt({ min: 50, max: 300 }).withMessage('Systolic BP must be between 50-300'),
  body('blood_pressure_diastolic').optional().isInt({ min: 30, max: 200 }).withMessage('Diastolic BP must be between 30-200'),
  body('weight').optional().isFloat({ min: 20, max: 500 }).withMessage('Weight must be between 20-500 kg'),
  body('heart_rate').optional().isInt({ min: 30, max: 250 }).withMessage('Heart rate must be between 30-250 bpm'),
  body('recorded_at').optional().isISO8601().withMessage('Invalid date format')
];

// GET /api/vitals - Get all vitals for a user
router.get('/', authenticateUser, (req, res) => {
  const { limit = 50, offset = 0, start_date, end_date } = req.query;
  
  let query = `
    SELECT * FROM vitals 
    WHERE user_id = ?
  `;
  let params = [req.userId];
  
  if (start_date && end_date) {
    query += ` AND recorded_at BETWEEN ? AND ?`;
    params.push(start_date, end_date);
  }
  
  query += ` ORDER BY recorded_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));
  
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to fetch vitals' });
    }
    
    res.json({
      success: true,
      data: rows,
      count: rows.length,
      userId: req.userId
    });
  });
});

// GET /api/vitals/:id - Get specific vital record
router.get('/:id', authenticateUser, (req, res) => {
  const vitalId = req.params.id;
  
  db.get(
    'SELECT * FROM vitals WHERE id = ? AND user_id = ?',
    [vitalId, req.userId],
    (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to fetch vital record' });
      }
      
      if (!row) {
        return res.status(404).json({ error: 'Vital record not found' });
      }
      
      res.json({
        success: true,
        data: row
      });
    }
  );
});

// POST /api/vitals - Create new vital record
router.post('/', authenticateUser, vitalsValidation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  
  const {
    blood_sugar,
    blood_pressure_systolic,
    blood_pressure_diastolic,
    weight,
    heart_rate,
    recorded_at
  } = req.body;
  
  const timestamp = recorded_at || new Date().toISOString();
  
  const query = `
    INSERT INTO vitals (
      user_id, blood_sugar, blood_pressure_systolic, 
      blood_pressure_diastolic, weight, heart_rate, recorded_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  const params = [
    req.userId,
    blood_sugar || null,
    blood_pressure_systolic || null,
    blood_pressure_diastolic || null,
    weight || null,
    heart_rate || null,
    timestamp
  ];
  
  db.run(query, params, function(err) {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to create vital record' });
    }
    
    // Fetch the created record
    db.get('SELECT * FROM vitals WHERE id = ?', [this.lastID], (err, row) => {
      if (err) {
        console.error('Error fetching created record:', err);
      }
      
      res.status(201).json({
        success: true,
        message: 'Vital record created successfully',
        data: row,
        id: this.lastID
      });
    });
  });
});

// PUT /api/vitals/:id - Update vital record
router.put('/:id', authenticateUser, vitalsValidation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  
  const vitalId = req.params.id;
  const updateFields = [];
  const params = [];
  
  // Build dynamic update query
  if (req.body.blood_sugar !== undefined) {
    updateFields.push('blood_sugar = ?');
    params.push(req.body.blood_sugar);
  }
  if (req.body.blood_pressure_systolic !== undefined) {
    updateFields.push('blood_pressure_systolic = ?');
    params.push(req.body.blood_pressure_systolic);
  }
  if (req.body.blood_pressure_diastolic !== undefined) {
    updateFields.push('blood_pressure_diastolic = ?');
    params.push(req.body.blood_pressure_diastolic);
  }
  if (req.body.weight !== undefined) {
    updateFields.push('weight = ?');
    params.push(req.body.weight);
  }
  if (req.body.heart_rate !== undefined) {
    updateFields.push('heart_rate = ?');
    params.push(req.body.heart_rate);
  }
  if (req.body.recorded_at !== undefined) {
    updateFields.push('recorded_at = ?');
    params.push(req.body.recorded_at);
  }
  
  if (updateFields.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }
  
  params.push(vitalId, req.userId);
  
  const query = `
    UPDATE vitals 
    SET ${updateFields.join(', ')}
    WHERE id = ? AND user_id = ?
  `;
  
  db.run(query, params, function(err) {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to update vital record' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Vital record not found or no changes made' });
    }
    
    // Fetch the updated record
    db.get('SELECT * FROM vitals WHERE id = ?', [vitalId], (err, row) => {
      if (err) {
        console.error('Error fetching updated record:', err);
      }
      
      res.json({
        success: true,
        message: 'Vital record updated successfully',
        data: row
      });
    });
  });
});

// DELETE /api/vitals/:id - Delete vital record
router.delete('/:id', authenticateUser, (req, res) => {
  const vitalId = req.params.id;
  
  db.run(
    'DELETE FROM vitals WHERE id = ? AND user_id = ?',
    [vitalId, req.userId],
    function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to delete vital record' });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Vital record not found' });
      }
      
      res.json({
        success: true,
        message: 'Vital record deleted successfully'
      });
    }
  );
});

// GET /api/vitals/summary - Get vitals summary for a user
router.get('/summary', authenticateUser, (req, res) => {
  const { days = 30 } = req.query;
  
  const query = `
    SELECT 
      COUNT(*) as total_records,
      AVG(blood_sugar) as avg_blood_sugar,
      AVG(blood_pressure_systolic) as avg_bp_systolic,
      AVG(blood_pressure_diastolic) as avg_bp_diastolic,
      AVG(weight) as avg_weight,
      AVG(heart_rate) as avg_heart_rate,
      MIN(recorded_at) as first_record,
      MAX(recorded_at) as last_record
    FROM vitals 
    WHERE user_id = ? 
    AND recorded_at >= datetime('now', '-${days} days')
  `;
  
  db.get(query, [req.userId], (err, row) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to fetch vitals summary' });
    }
    
    res.json({
      success: true,
      data: row,
      userId: req.userId,
      period_days: parseInt(days)
    });
  });
});

module.exports = router; 