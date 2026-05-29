const mysql = require('mysql2');

const conn = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'crudauth_db',
  port: process.env.DB_PORT || 3306
});

conn.connect(err => {
  if (err) throw err;
  console.log('Database connected successfully.');
});

module.exports = conn;