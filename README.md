# Verduurzamingshulp - Energielabel Berekening

Een moderne webapplicatie voor het berekenen van energielabels en het ontdekken van verduurzamingsopties voor woningen.

## 🚀 Quick Start

### Backend starten

```bash
cd backend
npm install
npm start
```

De backend draait op http://localhost:3000

### Frontend starten

```bash
cd frontend
npm install
npm run dev
```

De frontend draait op http://localhost:5173

## 📁 Projectstructuur

```
/project-root
  /frontend          - React + Vite + TailwindCSS
    /src
      /components    - Herbruikbare componenten
      /pages         - Pagina componenten
      /services      - API communicatie
      /context       - React Context voor state management
  /backend           - Node.js + Express API
    /routes          - API route definities
    /models          - Database modellen
    /controllers     - Business logica
    server.js        - Express server
  /database          - SQLite database bestand
```

## ✨ Functionaliteiten

### 1. Homepage
- Welkomstscherm met twee hoofdopties
- "Energielabel berekenen" - start nieuwe berekening
- "Verduurzamingsadvies" - (placeholder, komt later)
- "Verder gaan" - hervat opgeslagen sessie

### 2. Start Applicatie
- Invoer van gebruikersgegevens:
  - Gebruikersnaam (uniek)
  - Adres
  - Type woning
- Data wordt opgeslagen in SQLite database

### 3. Bereken je Label (3-kolommen layout)

#### A. Hulpvenster (links)
- Chatbot met lokale kennisbank
- Geeft uitleg over isolatie, glas, materialen
- Veelgestelde vragen als snelkoppelingen

#### B. Berekeningsgedeelte (midden)
Stap-voor-stap invoer voor:
- **Vloer**: materiaal, dikte, oppervlakte, R-waarde berekening
- **Muren**: muurtype, materiaal, dikte, oppervlakte, R-waarde
- **Dak**: daktype, materiaal, dikte, oppervlakte, R-waarde
- **Ramen**: 
  - Meerdere ramen toevoegen
  - Per raam: afmetingen, glastype, kozijn, oriëntatie
  - U-waarde automatisch berekend
  - Plattegrond tekenmodule (placeholder)

#### C. Overzicht & Voortgang (rechts)
- Visuele voortgangsbalk
- Checklist van stappen
- Live samenvatting van ingevoerde data
- Geschat energielabel bij 100% voortgang

### 4. Overzichtspagina (DataTable)
Tabelweergave met alle opgeslagen woninggegevens:
- Gebruiker
- Woningtype  
- Adres
- Isolatiegegevens per onderdeel
- Berekend energielabel (A t/m G)

## 🗄️ Database Schema

### Users tabel
```sql
- id (INTEGER PRIMARY KEY)
- username (TEXT UNIQUE)
- adres (TEXT)
- woningtype (TEXT)
- created_at (DATETIME)
```

### Woningdata tabel
```sql
- id (INTEGER PRIMARY KEY)
- username (TEXT, FOREIGN KEY)
- onderdeel (TEXT: vloer/muren/dak/ramen)
- gegevens_json (TEXT: JSON met alle details)
- created_at (DATETIME)
- updated_at (DATETIME)
```

## 🎨 Design & Styling

- **Framework**: TailwindCSS
- **Kleurenpalet**: 
  - Primary: Blauw (energielabel thema)
  - Accent: Groen (duurzaamheid)
  - Achtergrond: Licht grijs/wit
- **Componenten**: 
  - Cards met shadow
  - Buttons met hover states
  - Progress bars
  - Form inputs met focus states
  - Responsive grid layout

## 🔌 API Endpoints

### Users
- `POST /api/users` - Maak of update gebruiker
- `GET /api/users/:username` - Haal gebruiker op
- `GET /api/users` - Haal alle gebruikers op

### Data
- `POST /api/data` - Sla woninggegevens op
- `GET /api/data/:username` - Haal data voor gebruiker
- `GET /api/data` - Haal alle woningdata op

## 🛠️ Technologie Stack

**Frontend:**
- React 18
- Vite
- TailwindCSS
- React Router DOM
- Axios

**Backend:**
- Node.js
- Express
- Better-SQLite3
- CORS

**Database:**
- SQLite

## 📝 Gebruikersinstructies

1. **Start de applicatie**: Open homepage en klik op "Energielabel Berekenen"
2. **Vul je gegevens in**: Gebruikersnaam, adres, woningtype
3. **Doorloop de stappen**: Vul voor elk onderdeel (vloer, muren, dak, ramen) de gevraagde informatie in
4. **Gebruik de hulp**: De chatbot helpt je bij vragen over isolatie en materialen
5. **Bekijk je voortgang**: Rechterkolom toont real-time je voortgang
6. **Data wordt automatisch opgeslagen**: Je kunt altijd terugkomen en verder gaan
7. **Bekijk overzicht**: Zie alle berekeningen in de overzichtspagina

## 🔮 Toekomstige Uitbreidingen

- [ ] Interactieve plattegrond tekenmodule voor ramen
- [ ] Foto upload functionaliteit
- [ ] Verduurzamingsadvies module
- [ ] Geavanceerde energielabel berekening
- [ ] Export naar PDF
- [ ] Kostenberekeningsmogelijkheden
- [ ] Vergelijking voor/na renovatie

## 📄 Licentie

Dit is een educatief project.

---

**Ontwikkeld met ❤️ voor een duurzamere toekomst**
