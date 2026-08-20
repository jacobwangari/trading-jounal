# Liquidity Log — App Explanation

A walkthrough of what the app does, how the pieces fit together, and where to look when you want to change something.

---

## 1. What this app is

A personal trading journal for the New York liquidity-sweep reversal model. Each day (or each trade) you log a structured entry — context, what liquidity was swept, how the entry zone formed, execution details, and the outcome — and the app turns that log into win-rate and expectancy stats broken down by day, session, HTF bias, and setup quality.

It's a standard two-part web app:

- **Backend** (`backend/`) — an Express API that talks to MongoDB, handles login/signup, and stores/serves journal entries.
- **Frontend** (`frontend/`) — a React app (built with Vite) that renders the forms and dashboards, and talks to the backend over HTTP.

They run as two separate processes (two separate `npm run dev` commands, or two Docker containers) and communicate only through the API — the frontend never touches MongoDB directly.

---

## 2. How a request flows, end to end

Here's what happens when you save a new journal entry, as a concrete example of how every piece connects:

1. **You fill out the form** in the browser (`EntryForm.jsx` and its five `Section*.jsx` children). This is plain React state — nothing is saved yet.
2. **You click "Save entry."** `EntryForm.jsx` converts the flat form fields into the nested shape the API expects (`liquidity: {...}`, `execution: {...}`, etc. — see `toPayload()` inside that file) and calls `onSaved(payload)`.
3. **`App.jsx`** passes that payload to `createEntry()`, a function from the `useEntries` hook.
4. **`useEntries.js`** calls `api.post('/entries', payload)`. `api` is an Axios instance (`services/api.js`) configured with `withCredentials: true`, so your login cookie is automatically attached.
5. **The request leaves the browser** and hits the backend at `/api/entries` (in dev, Vite proxies this to `http://localhost:5000`; see `vite.config.js`).
6. **Express receives it** (`server.js`) and routes it through: global middleware (CORS, JSON parsing, rate limiting) → `entryRoutes.js` → the `protect` middleware (checks your login cookie is valid) → a small field-validation check → `entryController.createEntry`.
7. **`createEntry`** calls `Entry.create({ ...body, user: req.user._id })`. This is where Mongoose's `pre('validate')` hooks in `models/Entry.js` run automatically: they compute `dayOfWeek` from the date, and compute `rMultiple`/`riskAmount`/`rewardAmount`/`netProfit` from your entry/stop/exit prices — **not** from whatever the frontend calculated. This is deliberate (more on why in §5).
8. **MongoDB saves the document.** The controller sends the saved entry back as JSON.
9. **Back in the browser**, `useEntries.js` adds the new entry to local state, the UI switches to the Log tab, and you see your entry.

Every other action (loading the log, filtering, viewing stats, deleting an entry) follows the same pattern: a React component calls a hook function → the hook calls the API → Express validates and touches MongoDB → JSON comes back → React re-renders.

---

## 3. Backend, piece by piece

```
backend/
├── server.js                  entry point — wires everything together
└── src/
    ├── config/
    │   ├── database.js        connects to MongoDB
    │   └── auth.js            JWT secret, cookie settings
    ├── models/
    │   ├── User.js             account schema + password hashing
    │   └── Entry.js            journal entry schema + derived-field logic
    ├── controllers/
    │   ├── authController.js   register / login / logout / me
    │   └── entryController.js  create / list / get / update / delete / stats
    ├── routes/
    │   ├── authRoutes.js       maps URLs to authController functions
    │   └── entryRoutes.js      maps URLs to entryController functions
    ├── middleware/
    │   ├── auth.js             protect — checks you're logged in
    │   ├── validation.js       lightweight request-body checks
    │   └── errorHandler.js     catches errors, formats consistent JSON responses
    └── utils/
        ├── asyncHandler.js     wraps async route handlers so errors don't crash the server
        └── analytics.js        the MongoDB aggregation queries behind the Stats tab
```

**`server.js`** is the entry point. It creates the Express app, applies middleware in order (CORS → JSON body parsing → cookies → rate limiting), mounts the two route groups under `/api/auth` and `/api/entries`, and only starts listening once `connectDB()` succeeds — so the app never accepts traffic without a working database connection.

**Models** define both the shape of your data and the rules around it. `Entry.js` is the more interesting one: beyond field definitions, it has three `pre('validate')` hooks that run automatically before anything is saved —
- one derives `dayOfWeek` from `date`,
- one computes `rMultiple`, `riskAmount`, `rewardAmount`, and `netProfit` from raw prices,
- one enforces that a real trade (`outcome !== 'No Trade'`) must have a `direction` set.

**Controllers** contain the actual logic for each action — "create an entry," "compute stats," etc. They're the only place that talks to the models.

**Routes** are thin — they just say "this URL + this HTTP verb → run this controller function, but first run these middleware checks." `entryRoutes.js` puts `protect` in front of every route in the file with `router.use(protect)`, so there's no way to hit any entry endpoint without a valid login.

**Middleware** is code that runs *before* a controller. `protect` reads your login cookie, verifies it, and attaches `req.user` — every controller downstream can then trust `req.user._id` is real and stops there being any way to see someone else's data.

---

## 4. Frontend, piece by piece

```
frontend/src/
├── main.jsx                 mounts the React app into index.html
├── App.jsx                  top-level layout + which tab is active
├── context/AuthContext.jsx  holds "who is logged in," shared app-wide
├── hooks/
│   ├── useAuth.js            convenience hook to read AuthContext
│   └── useEntries.js         owns entries + stats state, and the CRUD calls
├── services/
│   ├── api.js                the configured Axios client
│   └── analytics.js          small display-formatting helpers (%, R values)
├── components/
│   ├── Layout/                Navbar, tab bar, login/signup screen
│   ├── EntryForm/              the 5-section entry form
│   ├── Log/                    the filterable list of past entries
│   ├── Stats/                  win-rate dashboard
│   └── Common/                 shared bits (pill selector, spinner)
└── styles/                    global.css (all the visual styling) + theme.js
```

**State lives in two places, deliberately kept small:**
- `AuthContext` — just "who's logged in," available to any component via `useAuth()`.
- `useEntries` — the list of entries and the stats object, available only inside `App.jsx`, passed down as props to `LogView` and `StatsDashboard`.

There's no Redux or other global state library — the app is small enough that React's built-in Context + a couple of hooks cover it without adding a dependency.

**`EntryForm.jsx`** is a container that renders `Section1` through `Section5` and holds one flat object in `useState` representing the whole form. Each `SectionN.jsx` component just receives `form` and a `setField` function and renders its slice of the fields — none of them talk to the API directly. Only the parent (`EntryForm.jsx`) knows how to turn the flat form into the nested API payload and submit it.

**`useEntries.js`** is the single source of truth for "what entries exist" and "what do the stats look like" on the frontend. Both `LogView` and `StatsDashboard` are handed data from this one hook (via `App.jsx`) rather than each fetching independently — so a delete in the Log tab and a refresh of Stats stay consistent.

---

## 5. Design decisions worth understanding (not just accepting)

**Why is R-multiple computed on the server, not the client?**
The frontend *does* show you a live "Calculated R" as you type (in `Section4.jsx`), but that's for your feedback only — it is never what gets saved. The backend recalculates it independently from the raw entry/stop/exit prices you sent. If it only trusted the frontend's number, a bug in the React code (or someone poking the API directly with a tool like `curl`) could silently corrupt your win-rate and expectancy stats with numbers that don't match your actual prices. Recomputing server-side means the stored data can never drift from the truth.

**Why is the login token in an httpOnly cookie instead of localStorage?**
A cookie marked `httpOnly` cannot be read by JavaScript running in the browser — only sent automatically by the browser to your own backend. If your React app ever had a bug that let an attacker run arbitrary JavaScript on your page (a cross-site scripting bug), a token sitting in `localStorage` would be theirs for the taking; a token in an httpOnly cookie is not. This is why `AuthContext.jsx` never stores or reads a token itself — it just asks the backend "am I logged in?" via `/api/auth/me` and trusts the cookie to do its job silently.

**Why does every entry route require `protect`, and every query filter by `user: req.user._id`?**
Two separate layers of the same protection. `protect` stops an anonymous request from reaching the controller at all. Filtering every database query by `req.user._id` stops a *logged-in* user from ever seeing or modifying another user's entries, even by guessing an entry's ID. Losing either layer would be a real vulnerability — they're intentionally redundant.

**Why do the stats come from MongoDB aggregation pipelines instead of JavaScript?**
`utils/analytics.js` uses MongoDB's `$group`/`$avg`/`$cond` aggregation stages to compute win rates directly inside the database, rather than pulling every entry into Node and looping over them in JavaScript. At your current scale (a personal journal) this wouldn't matter either way — but it's also just less code, and it means the stats logic lives in exactly one place instead of being duplicated between a "for testing" JS version and a "for real" aggregation version.

**Why "No Trade" as a valid outcome?**
Section 5 of the model's journaling procedure (documented in `SMC_ICT_Reversal_Concepts_Reference.md`, if you kept that file) treats *not* taking a bad setup as something worth recording, not just wins and losses. The schema enforces this at the validation level: a real trade requires a `direction`, but `outcome: 'No Trade'` explicitly doesn't — so you can log a day where you watched, saw no valid setup, and walked away, and that discipline shows up in your `noTradeDays` stat.

---

## 6. Where to make common changes

| You want to... | Start here |
|---|---|
| Add a new field to the journal entry | `backend/src/models/Entry.js` (schema) → the matching `SectionN.jsx` (form input) → `EntryForm.jsx`'s `toPayload()` (map it into the request) → `Log/EntryCard.jsx` (display it) |
| Add a new stats breakdown (e.g. win rate by direction) | `backend/src/utils/analytics.js` (add a `winRateBy()` call) → `entryController.stats` already returns whatever's in `getStats()` → `Stats/StatsDashboard.jsx` (render a new `<WinRateChart>`) |
| Change the color palette / fonts | `frontend/src/styles/global.css` (CSS variables at the top) and `styles/theme.js` |
| Add password reset | New fields on `User.js` (`passwordResetToken`, `passwordResetExpires`), new routes in `authRoutes.js`, new controller functions in `authController.js` — not built yet, flagged in the README |
| Let an entry be edited after saving | The backend route already exists (`PATCH /api/entries/:id` in `entryRoutes.js` → `entryController.updateEntry`) — you'd need to add an "Edit" button in `EntryCard.jsx` that opens `EntryForm` pre-filled and calls that endpoint instead of `POST` |

---

## 7. Running it

See `README.md` in the project root for exact commands. Short version: start MongoDB, start the backend (`cd backend && npm install && npm run dev`), start the frontend (`cd frontend && npm install && npm run dev`), then open `http://localhost:5173` and create an account.
