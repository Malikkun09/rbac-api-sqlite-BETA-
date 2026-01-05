const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'database.sqlite');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    process.exit(1);
  }
  console.log('Connected to SQLite database');
});

function initDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          role TEXT DEFAULT 'user',
          created_at TEXT DEFAULT (datetime('now'))
        )
      `, (err) => {
        if (err) {
          reject(err);
          return;
        }
        console.log('Users table created/verified');
        resolve();
      });
    });
  });
}

function createAdminUser() {
  return new Promise(async (resolve, reject) => {
    try {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin123', 10);

      db.run(`
        INSERT OR IGNORE INTO users (username, password, role)
        VALUES (?, ?, ?)
      `, ['admin', hashedPassword, 'admin'], (err) => {
        if (err) {
          reject(err);
          return;
        }
        console.log('Admin user ready (username: admin, password: admin123)');
        resolve();
      });
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = {
  db,
  initDatabase,
  createAdminUser
};
