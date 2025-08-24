const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

// Database file path
const dbPath = path.join(__dirname, '../../data/madhumaymitra.db');

// Ensure data directory exists
const fs = require('fs');
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database tables
const initDatabase = async () => {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath);
    
    db.serialize(() => {
      // Create users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          first_name VARCHAR(100) NOT NULL,
          last_name VARCHAR(100) NOT NULL,
          diabetes_type VARCHAR(50),
          diagnosis_date DATE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create vitals table
      db.run(`
        CREATE TABLE IF NOT EXISTS vitals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          blood_sugar DECIMAL(5,2),
          blood_pressure_systolic INTEGER,
          blood_pressure_diastolic INTEGER,
          weight DECIMAL(5,2),
          heart_rate INTEGER,
          recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Create indexes for better performance
      db.run(`CREATE INDEX IF NOT EXISTS idx_vitals_user_id ON vitals(user_id)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_vitals_recorded_at ON vitals(recorded_at)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);

      // Insert demo user if not exists
      db.get("SELECT id FROM users WHERE email = ?", ['demo@madhumaymitra.com'], (err, row) => {
        if (err) {
          console.error('Error checking demo user:', err);
          db.close();
          reject(err);
          return;
        }
        
        if (!row) {
          const hashedPassword = bcrypt.hashSync('demo123', 10);
          db.run(`
            INSERT INTO users (email, password_hash, first_name, last_name, diabetes_type, diagnosis_date)
            VALUES (?, ?, ?, ?, ?, ?)
          `, [
            'demo@madhumaymitra.com',
            hashedPassword,
            'Demo',
            'User',
            'Type 2',
            '2023-01-01'
          ], function(err) {
            if (err) {
              console.error('Error creating demo user:', err);
              db.close();
              reject(err);
              return;
            }
            
            console.log('✅ Demo user created with ID:', this.lastID);
            
            // Insert some sample vitals data
            const sampleVitals = [
              [this.lastID, 120, 130, 80, 70.5, 72, '2024-01-15 08:00:00'],
              [this.lastID, 95, 125, 78, 70.2, 68, '2024-01-16 08:00:00'],
              [this.lastID, 110, 135, 82, 70.8, 75, '2024-01-17 08:00:00']
            ];
            
            let vitalsInserted = 0;
            const totalVitals = sampleVitals.length;
            
            sampleVitals.forEach(vital => {
              db.run(`
                INSERT INTO vitals (user_id, blood_sugar, blood_pressure_systolic, blood_pressure_diastolic, weight, heart_rate, recorded_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
              `, vital, function(err) {
                if (err) {
                  console.error('Error inserting vital:', err);
                } else {
                  vitalsInserted++;
                  console.log(`✅ Inserted vital ${vitalsInserted}/${totalVitals}`);
                  
                  // Check if all vitals have been inserted
                  if (vitalsInserted === totalVitals) {
                    console.log('✅ Sample vitals data inserted');
                    console.log('✅ Database initialized successfully');
                    db.close();
                    resolve();
                  }
                }
              });
            });
          });
        } else {
          console.log('✅ Demo user already exists');
          console.log('✅ Database initialized successfully');
          db.close();
          resolve();
        }
      });
    });
  });
};

// Close database connection
const closeDatabase = () => {
  // This function is kept for compatibility but the database is now closed
  // automatically after initialization
  console.log('Database connection already closed');
};

// Run initialization
if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('🎉 MadhumayMitra database setup complete!');
    })
    .catch((err) => {
      console.error('❌ Database initialization failed:', err);
      process.exit(1);
    });
}

module.exports = { initDatabase, closeDatabase }; 