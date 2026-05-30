const mysql = require('mysql2');

const conn = mysql.createConnection({
  host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
  user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
  password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || '',
  database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'crudauth_db',
  port: process.env.DB_PORT || process.env.MYSQLPORT || 3306
});

conn.connect(err => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Database connected successfully.');
    
    // Automatically add role column if it doesn't exist
    conn.query("SHOW COLUMNS FROM users LIKE 'role'", (err, rows) => {
      if (err) {
        console.warn('Could not query users table columns (it might not exist yet):', err.message);
        return;
      }
      
      if (rows.length === 0) {
        conn.query("ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'Member'", (alterErr) => {
          if (alterErr) {
            console.error('Failed to add role column:', alterErr.message);
          } else {
            console.log('Role column successfully added to users table.');
            // Initialize main admin
            conn.query("UPDATE users SET role = 'Admin' WHERE email = 'rendyakun50@gmail.com'", (updateErr) => {
              if (updateErr) console.error('Failed to set default admin:', updateErr.message);
              else console.log('Successfully set rendyakun50@gmail.com as Admin.');
            });
          }
        });
      } else {
        // Just make sure rendyakun50@gmail.com is set as Admin if not already
        conn.query("UPDATE users SET role = 'Admin' WHERE email = 'rendyakun50@gmail.com' AND role != 'Admin'", (updateErr, results) => {
          if (updateErr) console.error('Failed to update default admin:', updateErr.message);
          else if (results && results.affectedRows > 0) {
            console.log('Successfully set/verified rendyakun50@gmail.com as Admin.');
          }
        });
      }
    });
  }
});

module.exports = conn;