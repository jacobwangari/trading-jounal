# Liquidity Log — Trading Journal (MERN)

Full-stack rewrite of the single-file prototype: Express + MongoDB (Mongoose) backend
with cookie-based JWT auth, React (Vite) frontend, matching the proposed project layout.

## Structure

```
trading-journal/
├── backend/     Express API, Mongoose models, JWT auth
├── frontend/    React (Vite) SPA
└── docker-compose.yml
```

## Quick start (local, no Docker)

**Backend**
```bash
cd backend
cp .env.example .env    # then edit JWT_SECRET and MONGO_URI if needed
npm install
npm run dev              # http://localhost:5000
```
Requires a running MongoDB instance (local install, or `docker run -p 27017:27017 mongo:7`).

**Frontend**
```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```
Vite proxies `/api/*` to `http://localhost:5000` (see `vite.config.js`), so the
frontend and backend can run on separate ports in dev without CORS pain.

## Quick start (Docker)

```bash
JWT_SECRET=$(openssl rand -hex 32) docker compose up --build
```
- Frontend: http://localhost:5173
- Backend:  http://localhost:5000/api/health
- Mongo data persists in the `mongo-data` volume.

## Auth model

- JWT is issued on register/login and set as an **httpOnly cookie** — the frontend
  never reads or stores the token directly, which avoids XSS token theft.
- `withCredentials: true` on the axios instance ensures the cookie is sent on every request.
- All `/api/entries/*` routes are behind `protect` middleware and scoped to `req.user._id` —
  one user can never read or modify another user's entries.

## Where things live relative to your original schema conversation

- `backend/src/models/Entry.js` — the schema from the design review, trimmed to the
  fields you actually need now (position size, R-multiple, plannedRR) and holding off
  on the speculative additions (event sourcing, ML feature store, session market-context).
- `backend/src/utils/analytics.js` — the four win-rate breakdowns (day/session/HTF/quality)
  as MongoDB aggregation pipelines, replacing the client-side JS math from the prototype.
- R-multiple, riskAmount, rewardAmount, netProfit, and dayOfWeek are **all computed
  server-side** in a `pre('validate')` hook — never trusted from the client — so a bug
  or a modified request can't desync your stats from your actual prices.

## Known gaps / next steps

- No password reset / email verification flow yet (noted in the schema review, not built).
- No rate-limit store shared across processes — if you deploy multiple backend instances,
  swap the in-memory `express-rate-limit` store for a Redis-backed one.
- `EntryForm` submits one full entry per save; there's no separate "edit later" PATCH flow
  wired into the UI yet, though `PATCH /api/entries/:id` exists on the backend for it.
