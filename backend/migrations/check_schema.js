import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../database/database.sqlite');

console.log('🔍 Checking database schema...');
console.log('📁 Database path:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Database connection error:', err);
    process.exit(1);
  }
});

db.all('PRAGMA table_info(users)', (err, rows) => {
  if (err) {
    console.error('❌ Error getting schema:', err);
    process.exit(1);
  }
  
  console.log('\n📋 Current users table schema:');
  console.log('─'.repeat(80));
  rows.forEach(col => {
    console.log(`${col.name.padEnd(30)} ${col.type.padEnd(15)} ${col.notnull ? 'NOT NULL' : ''} ${col.dflt_value ? `DEFAULT ${col.dflt_value}` : ''}`);
  });
  console.log('─'.repeat(80));
  console.log(`\n✅ Total columns: ${rows.length}`);
  
  db.close();
});
