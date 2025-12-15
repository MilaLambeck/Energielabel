import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../database/database.sqlite');

// Create database instance
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('📦 Connected to SQLite database');
  }
});

// Database initialisatie
function initializeDatabase() {
  // Users tabel
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      naam TEXT,
      adres TEXT,
      woningtype TEXT,
      bouwjaar INTEGER,
      gebruiksoppervlakte REAL,
      woningOrientatie TEXT,
      verdieping TEXT,
      bouwlaag TEXT,
      aantalBuitenmuren TEXT,
      heeftDak INTEGER,
      heeftKruipruimte INTEGER,
      delenToestaan INTEGER DEFAULT 0,
      luchtdichtheid REAL,
      luchtdichtheidGemeten TEXT,
      koudeBruggen TEXT,
      laatsteRenovatie TEXT,
      pvOrientatie TEXT,
      pvHelling INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating users table:', err);
  });

  // Woningdata tabel
  db.run(`
    CREATE TABLE IF NOT EXISTS woningdata (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      onderdeel TEXT NOT NULL,
      gegevens_json TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (username) REFERENCES users(username)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating woningdata table:', err);
    } else {
      console.log('✅ Database tabellen geïnitialiseerd');
    }
  });
}

// Initialiseer bij import
initializeDatabase();

export default db;
