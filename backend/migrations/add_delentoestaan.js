import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../database/database.sqlite');

console.log('🔄 Adding missing delenToestaan column...');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Database connection error:', err);
    process.exit(1);
  } else {
    console.log('📦 Connected to database');
  }
});

db.run('ALTER TABLE users ADD COLUMN delenToestaan INTEGER DEFAULT 0', (err) => {
  if (err) {
    if (err.message.includes('duplicate column')) {
      console.log('⏭️  Column already exists (skipped)');
    } else {
      console.error('❌ Error:', err.message);
    }
  } else {
    console.log('✅ Successfully added delenToestaan column');
  }
  
  db.close(() => {
    console.log('📦 Database closed');
    process.exit(0);
  });
});
