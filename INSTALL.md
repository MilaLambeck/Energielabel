# Installatie & Start Scripts

Dit bestand bevat handige commando's om de applicatie te installeren en te starten.

## Volledige Installatie

### Windows (PowerShell)

```powershell
# Backend dependencies installeren
cd backend
npm install

# Frontend dependencies installeren
cd ../frontend
npm install

# Terug naar root
cd ..
```

### Linux/Mac

```bash
# Backend dependencies installeren
cd backend && npm install

# Frontend dependencies installeren
cd ../frontend && npm install

# Terug naar root
cd ..
```

## Applicatie Starten

### Optie 1: Handmatig (twee terminals)

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Optie 2: Met concurrently (aanbevolen)

Installeer eerst concurrently in de root:
```bash
npm install -g concurrently
```

Maak een `package.json` in de root:
```json
{
  "name": "verduurzamingshulp",
  "scripts": {
    "start": "concurrently \"cd backend && npm start\" \"cd frontend && npm run dev\"",
    "install-all": "cd backend && npm install && cd ../frontend && npm install"
  }
}
```

Dan kun je alles tegelijk starten:
```bash
npm start
```

## Development Mode

Frontend met hot reload:
```bash
cd frontend
npm run dev
```

Backend met nodemon:
```bash
cd backend
npm install -D nodemon  # Als nog niet geïnstalleerd
npm run dev
```

## Productie Build

```bash
cd frontend
npm run build
```

De productie build komt in `frontend/dist/`

## Database

De SQLite database wordt automatisch aangemaakt bij de eerste start van de backend in:
```
database/database.sqlite
```

## Poorten

- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:5173
- **API**: http://localhost:3000/api

## Troubleshooting

### Poort 3000 al in gebruik?

Wijzig in `backend/server.js`:
```javascript
const PORT = process.env.PORT || 3001; // Verander naar 3001
```

En in `frontend/vite.config.js`:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:3001', // Match met backend poort
    changeOrigin: true,
  }
}
```

### Dependencies installatie problemen?

Verwijder `node_modules` en probeer opnieuw:
```bash
rm -rf backend/node_modules frontend/node_modules
# of Windows
Remove-Item -Recurse -Force backend/node_modules, frontend/node_modules

# Dan opnieuw installeren
cd backend && npm install
cd ../frontend && npm install
```

### Database reset

```bash
# Verwijder database
rm database/database.sqlite
# of Windows
Remove-Item database/database.sqlite

# Start backend opnieuw - database wordt opnieuw aangemaakt
```
