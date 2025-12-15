# Git & GitHub Setup Guide

## Stap 1: Git installeren

Als Git nog niet geïnstalleerd is, download en installeer het van:
https://git-scm.com/download/win

## Stap 2: Git configureren

Open PowerShell en voer deze commando's uit:

```powershell
git config --global user.name "Jouw Naam"
git config --global user.email "jouw.email@example.com"
```

## Stap 3: Repository initialiseren

```powershell
cd "c:\Users\lambe\Versie 2"
git init
```

## Stap 4: Bestanden toevoegen

```powershell
git add .
```

## Stap 5: Eerste commit maken

```powershell
git commit -m "Initial commit: Verduurzamingshulp energielabel calculator"
```

## Stap 6: GitHub repository aanmaken

1. Ga naar https://github.com
2. Log in op je account
3. Klik op "New repository" (groene knop rechtsboven)
4. Vul in:
   - Repository name: `verduurzamingshulp` (of een andere naam)
   - Description: "Energielabel calculator en verduurzamingsadvies tool"
   - Kies Public of Private
   - **NIET** aanvinken: "Initialize with README" (je hebt er al een)
5. Klik "Create repository"

## Stap 7: Lokale repository koppelen aan GitHub

GitHub toont je na het aanmaken van de repository de commando's. Gebruik deze:

```powershell
git remote add origin https://github.com/JOUW-USERNAME/verduurzamingshulp.git
git branch -M main
git push -u origin main
```

Vervang `JOUW-USERNAME` met je GitHub gebruikersnaam.

## Toekomstige updates pushen

Na wijzigingen in je code:

```powershell
# Controleer welke bestanden gewijzigd zijn
git status

# Voeg alle wijzigingen toe
git add .

# Maak een commit met beschrijving
git commit -m "Beschrijving van je wijzigingen"

# Push naar GitHub
git push
```

## Handige Git commando's

```powershell
# Status van repository bekijken
git status

# Geschiedenis bekijken
git log

# Specifiek bestand toevoegen
git add bestandsnaam.js

# Laatste commit ongedaan maken (lokaal)
git reset --soft HEAD~1

# Verschillen bekijken
git diff

# Branches bekijken
git branch

# Nieuwe branch maken
git checkout -b nieuwe-feature
```

## .gitignore check

Controleer of `.gitignore` correct is ingesteld. Deze bestanden worden NIET naar GitHub gepusht:
- node_modules/
- database/*.db
- *.log
- .env bestanden

## Belangrijke notities

⚠️ **LET OP:**
- De database bestanden (*.db) worden NIET naar GitHub gepusht (staat in .gitignore)
- De node_modules mappen worden NIET gepusht (te groot, en kunnen opnieuw geïnstalleerd worden met `npm install`)
- Geheime keys of wachtwoorden NOOIT in de code zetten!

✅ **WEL gepusht worden:**
- Alle broncode (frontend & backend)
- package.json bestanden
- README.md
- Configuratie bestanden
- Migratie scripts

## Klaar!

Je repository is nu klaar voor GitHub! 🚀
