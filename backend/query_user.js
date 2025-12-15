import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.default.Database(join(dirname(__dirname), 'database', 'woningen.db'));

db.get('SELECT * FROM users WHERE naam = ?', ['JoV'], (err, row) => {
  if (err) {
    console.error('Error:', err);
  } else if (row) {
    console.log('\n=== JoV Gebruikersgegevens ===\n');
    console.log(JSON.stringify(row, null, 2));
  } else {
    console.log('Gebruiker JoV niet gevonden');
  }
  db.close();
});
