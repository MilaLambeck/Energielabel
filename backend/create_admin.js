import db from './models/database.js';

// Maak admin gebruiker aan
const adminUser = {
  username: 'admin',
  naam: 'Administrator',
  adres: 'Admin Panel',
  bouwjaar: 2000,
  woningtype: 'Overig',
  oppervlakte: 0,
  aantalVerdiepingen: 1,
  heeftKelder: 0,
  heeftZolder: 0,
  heeftDak: 0,
  gebruiksoppervlakte: 0,
  delenToestaan: 1
};

const sql = `
  INSERT OR REPLACE INTO users (
    username, naam, adres, bouwjaar, woningtype,
    heeftDak, gebruiksoppervlakte, delenToestaan
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

db.run(sql, [
  adminUser.username,
  adminUser.naam,
  adminUser.adres,
  adminUser.bouwjaar,
  adminUser.woningtype,
  adminUser.heeftDak,
  adminUser.gebruiksoppervlakte,
  adminUser.delenToestaan
], (err) => {
  if (err) {
    console.error('❌ Fout bij aanmaken admin:', err);
    process.exit(1);
  } else {
    console.log('✅ Admin gebruiker aangemaakt/bijgewerkt');
    console.log('Username: admin');
    console.log('Je kunt nu inloggen met gebruikersnaam "admin"');
    db.close();
    process.exit(0);
  }
});
