# HWR Studi-Dashboard

Web-App mit Stundenplan, Campusplan, Karteikarten und Notenrechner für Studierende Informatik der HWR Berlin.
Frontend (Vue 3) und Backend (Express, REST-API) liegen in diesem Repository.

## Voraussetzungen

Node.js ab Version 20

## Installation
```
cd backend && npm install
cd ../frontend && npm install
```

## Starten

Backend und Frontend laufen in zwei Terminals:
```

# Terminal 1  Backend (Port 3000)
cd backend
node index.js

# Terminal 2  Frontend (Port 5173)
cd frontend
npm run dev
```

Die App ist dann unter http://localhost:5173 erreichbar.
Die Datenbank wird beim ersten Start automatisch angelegt.

Demo-Zugang: demo@example.com Passwort: demo1234
