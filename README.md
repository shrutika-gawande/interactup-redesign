# InteractUp — MERN Stack Web Application

Full-stack MongoDB, Express, React, and Node.js implementation of **InteractUp — Accelerating Potential**.

## Project Structure

- `server/` — Express REST API + Mongoose models + JWT authentication + MongoDB (auto-falls back to `mongodb-memory-server` if local `mongod` is not running)
- `client/` — React 19 + Vite + React Router SPA preserving the warm editorial design, light/dark theme toggle, 12 community pages, 30-second Speaker Booth, Streak Arena, Circle Matcher quiz, and Member/Admin Portal

## Running Locally

1. Install dependencies in root, `server/`, and `client/`:
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
2. Configure `server/.env` (optional — defaults to `mongodb://127.0.0.1:27017/interactup` with automatic `mongodb-memory-server` fallback and `PORT=5000`).
3. Start both backend and frontend in development:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/health`

## Demo Credentials

- **Member Portal:** `demo@interactup.in` / `demo123`
- **Admin Console:** click **Admin console** with password `admin`
