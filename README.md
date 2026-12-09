# RescueNet AI — Emergency Response & Logistics Swarm

A demonstration prototype for coordinating disaster-relief supplies using six collaborating software agents.

## Stack
- React + Vite
- Express + Node.js
- SQLite (`sqlite3`)
- Leaflet + OpenStreetMap
- Recharts + Lucide React

## Requirements
Node.js 18+ and npm.

## Run locally

Open two VS Code terminals.

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
API: http://localhost:5000

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173

The first backend start creates and seeds `backend/database/rescuenet.db`.

## Demo workflow
1. Open the Dashboard.
2. Select a disaster type and click **Run response simulation**.
3. The Coordinator runs Weather, Demand, Inventory, Route Safety and Dispatch agents.
4. Review the generated orders and agent activity log.

All locations, weather events, vehicle positions and road conditions are simulated demo data. This is not a real emergency dispatch service or live GPS tracker.

## Notes
- Weather API integration is optional; the demo works without API keys.
- Map tiles require an internet connection.
- Do not commit `.env`, `node_modules`, or private operational data.
