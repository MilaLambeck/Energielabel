import db from '../models/database.js';

// Sla woninggegevens op
export const saveWoningData = (req, res) => {
  try {
    const { username, onderdeel, gegevens } = req.body;

    if (!username || !onderdeel || !gegevens) {
      return res.status(400).json({ 
        error: 'Username, onderdeel en gegevens zijn verplicht' 
      });
    }

    // Check of gebruiker bestaat
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
      if (err) {
        console.error('Error checking user:', err);
        return res.status(500).json({ error: 'Server error', details: err.message });
      }

      if (!user) {
        return res.status(404).json({ error: 'Gebruiker niet gevonden' });
      }

      const gegevensJson = JSON.stringify(gegevens);

      // Check of er al data is voor dit onderdeel
      db.get(
        'SELECT * FROM woningdata WHERE username = ? AND onderdeel = ?',
        [username, onderdeel],
        (err, existingData) => {
          if (err) {
            console.error('Error checking existing data:', err);
            return res.status(500).json({ error: 'Server error', details: err.message });
          }

          if (existingData) {
            // Update bestaande data
            db.run(
              'UPDATE woningdata SET gegevens_json = ?, updated_at = CURRENT_TIMESTAMP WHERE username = ? AND onderdeel = ?',
              [gegevensJson, username, onderdeel],
              (err) => {
                if (err) {
                  console.error('Error updating data:', err);
                  return res.status(500).json({ error: 'Server error', details: err.message });
                }
                return res.json({
                  message: 'Woningdata bijgewerkt',
                  onderdeel
                });
              }
            );
          } else {
            // Insert nieuwe data
            db.run(
              'INSERT INTO woningdata (username, onderdeel, gegevens_json) VALUES (?, ?, ?)',
              [username, onderdeel, gegevensJson],
              (err) => {
                if (err) {
                  console.error('Error inserting data:', err);
                  return res.status(500).json({ error: 'Server error', details: err.message });
                }
                return res.status(201).json({
                  message: 'Woningdata opgeslagen',
                  onderdeel
                });
              }
            );
          }
        }
      );
    });
  } catch (error) {
    console.error('Error in saveWoningData:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// Haal woninggegevens op voor een gebruiker
export const getWoningData = (req, res) => {
  try {
    const { username } = req.params;

    db.all(
      'SELECT * FROM woningdata WHERE username = ? ORDER BY created_at ASC',
      [username],
      (err, data) => {
        if (err) {
          console.error('Error getting woning data:', err);
          return res.status(500).json({ error: 'Server error', details: err.message });
        }

        // Parse JSON gegevens
        const parsedData = data.map(item => ({
          id: item.id,
          username: item.username,
          onderdeel: item.onderdeel,
          gegevens: JSON.parse(item.gegevens_json),
          created_at: item.created_at,
          updated_at: item.updated_at
        }));

        res.json(parsedData);
      }
    );
  } catch (error) {
    console.error('Error in getWoningData:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// Haal alle woningdata op (voor DataTable)
export const getAllWoningData = (req, res) => {
  try {
    // Eerst alle users ophalen
    db.all('SELECT * FROM users ORDER BY created_at DESC', [], (err, users) => {
      if (err) {
        console.error('Error getting users:', err);
        return res.status(500).json({ error: 'Server error', details: err.message });
      }

      // Voor elke user, haal woningdata op
      const results = [];
      let completed = 0;

      if (users.length === 0) {
        return res.json([]);
      }

      users.forEach(user => {
        db.all(
          'SELECT * FROM woningdata WHERE username = ?',
          [user.username],
          (err, woningData) => {
            if (err) {
              console.error('Error getting woning data for user:', err);
            }

            const data = {
              username: user.username,
              adres: user.adres,
              woningtype: user.woningtype,
              onderdelen: {}
            };

            if (woningData && woningData.length > 0) {
              woningData.forEach(item => {
                try {
                  data.onderdelen[item.onderdeel] = JSON.parse(item.gegevens_json);
                } catch (e) {
                  data.onderdelen[item.onderdeel] = {};
                }
              });
            }

            results.push(data);
            completed++;

            // Als alle users verwerkt zijn, stuur response
            if (completed === users.length) {
              res.json(results);
            }
          }
        );
      });
    });
  } catch (error) {
    console.error('Error in getAllWoningData:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};
