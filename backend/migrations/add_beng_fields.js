import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../database/database.sqlite');

console.log('🔄 Starting migration to add BENG/EPC fields...');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Database connection error:', err);
    process.exit(1);
  } else {
    console.log('📦 Connected to database');
  }
});

const alterCommands = [
  'ALTER TABLE users ADD COLUMN bouwjaar INTEGER',
  'ALTER TABLE users ADD COLUMN gebruiksoppervlakte REAL',
  'ALTER TABLE users ADD COLUMN luchtdichtheid REAL',
  'ALTER TABLE users ADD COLUMN luchtdichtheidGemeten TEXT',
  'ALTER TABLE users ADD COLUMN koudeBruggen TEXT',
  'ALTER TABLE users ADD COLUMN laatsteRenovatie TEXT',
  'ALTER TABLE users ADD COLUMN pvOrientatie TEXT',
  'ALTER TABLE users ADD COLUMN pvHelling INTEGER'
];

let completed = 0;
let errors = 0;

alterCommands.forEach((command, index) => {
  db.run(command, (err) => {
    if (err) {
      // Ignore "duplicate column" errors - means field already exists
      if (!err.message.includes('duplicate column')) {
        console.error(`❌ Error with command ${index + 1}:`, err.message);
        errors++;
      } else {
        console.log(`⏭️  Column already exists (skipped): ${command.split(' ')[5]}`);
      }
    } else {
      console.log(`✅ Successfully added: ${command.split(' ')[5]}`);
    }
    
    completed++;
    if (completed === alterCommands.length) {
      db.close((err) => {
        if (err) {
          console.error('❌ Error closing database:', err);
        } else {
          console.log('📦 Database closed');
          console.log(`\n✅ Migration complete! Added ${alterCommands.length - errors} new columns.`);
          process.exit(0);
        }
      });
    }
  });
});
