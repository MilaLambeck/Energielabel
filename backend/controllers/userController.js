import db from '../models/database.js';

// Maak of update gebruiker
export const createOrUpdateUser = (req, res) => {
  try {
    const { 
      username, 
      naam, 
      adres, 
      woningtype, 
      bouwjaar,
      gebruiksoppervlakte,
      woningOrientatie, 
      verdieping, 
      bouwlaag, 
      aantalBuitenmuren, 
      heeftDak, 
      heeftKruipruimte,
      delenToestaan,
      luchtdichtheid,
      luchtdichtheidGemeten,
      koudeBruggen,
      laatsteRenovatie,
      pvOrientatie,
      pvHelling
    } = req.body;

    console.log('📝 Creating/updating user:', { username, naam, woningtype });

    if (!username) {
      console.error('❌ Username is missing');
      return res.status(400).json({ error: 'Gebruikersnaam is verplicht' });
    }

    // Converteer booleans naar integers voor SQLite
    const heeftDakInt = heeftDak ? 1 : 0;
    const heeftKruipruimteInt = heeftKruipruimte ? 1 : 0;
    const delenToestaanInt = delenToestaan ? 1 : 0;

    // Check of gebruiker al bestaat
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, existingUser) => {
      if (err) {
        console.error('❌ Error checking user:', err);
        return res.status(500).json({ error: 'Server error', details: err.message });
      }

      console.log('🔍 User exists:', !!existingUser);

      if (existingUser) {
        // Update bestaande gebruiker
        db.run(
          `UPDATE users SET 
            naam = ?, 
            adres = ?, 
            woningtype = ?, 
            bouwjaar = ?,
            gebruiksoppervlakte = ?,
            woningOrientatie = ?, 
            verdieping = ?, 
            bouwlaag = ?, 
            aantalBuitenmuren = ?, 
            heeftDak = ?, 
            heeftKruipruimte = ?,
            delenToestaan = ?,
            luchtdichtheid = ?,
            luchtdichtheidGemeten = ?,
            koudeBruggen = ?,
            laatsteRenovatie = ?,
            pvOrientatie = ?,
            pvHelling = ?
          WHERE username = ?`,
          [naam, adres, woningtype, bouwjaar || null, gebruiksoppervlakte || null, woningOrientatie || null, verdieping || null, bouwlaag || null, aantalBuitenmuren || null, heeftDakInt, heeftKruipruimteInt, delenToestaanInt, luchtdichtheid || null, luchtdichtheidGemeten || null, koudeBruggen || null, laatsteRenovatie || null, pvOrientatie || null, pvHelling || null, username],
          (err) => {
            if (err) {
              console.error('❌ Error updating user:', err);
              return res.status(500).json({ error: 'Server error', details: err.message });
            }
            console.log('✅ User updated successfully');
            return res.json({
              message: 'Gebruiker bijgewerkt',
              user: { username, naam },
              isExisting: true
            });
          }
        );
      } else {
        // Maak nieuwe gebruiker
        db.run(
          `INSERT INTO users 
            (username, naam, adres, woningtype, bouwjaar, gebruiksoppervlakte, woningOrientatie, verdieping, bouwlaag, aantalBuitenmuren, heeftDak, heeftKruipruimte, delenToestaan, luchtdichtheid, luchtdichtheidGemeten, koudeBruggen, laatsteRenovatie, pvOrientatie, pvHelling) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [username, naam, adres, woningtype, bouwjaar || null, gebruiksoppervlakte || null, woningOrientatie || null, verdieping || null, bouwlaag || null, aantalBuitenmuren || null, heeftDakInt, heeftKruipruimteInt, delenToestaanInt, luchtdichtheid || null, luchtdichtheidGemeten || null, koudeBruggen || null, laatsteRenovatie || null, pvOrientatie || null, pvHelling || null],
          (err) => {
            if (err) {
              console.error('❌ Error creating user:', err);
              return res.status(500).json({ error: 'Server error', details: err.message });
            }
            console.log('✅ User created successfully');
            return res.status(201).json({
              message: 'Gebruiker aangemaakt',
              user: { username, naam },
              isExisting: false
            });
          }
        );
      }
    });
  } catch (error) {
    console.error('Error in createOrUpdateUser:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// Haal gebruiker op
export const getUser = (req, res) => {
  try {
    const { username } = req.params;

    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
      if (err) {
        console.error('Error getting user:', err);
        return res.status(500).json({ error: 'Server error', details: err.message });
      }

      if (!user) {
        return res.status(404).json({ error: 'Gebruiker niet gevonden' });
      }

      res.json(user);
    });
  } catch (error) {
    console.error('Error in getUser:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// Haal alle gebruikers op (zonder privé info zoals naam en adres)
export const getAllUsers = (req, res) => {
  try {
    db.all('SELECT username, woningtype, created_at FROM users ORDER BY created_at DESC', [], (err, users) => {
      if (err) {
        console.error('Error getting all users:', err);
        return res.status(500).json({ error: 'Server error', details: err.message });
      }
      res.json(users);
    });
  } catch (error) {
    console.error('Error in getAllUsers:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};
