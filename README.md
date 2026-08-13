# Travel Agent

Generate a day-by-day travel itinerary from a destination, trip length,
budget, traveler "persona," and interests — filled in by typing, speaking, or
snapping a photo of the place. Built as a React SPA on top of an Express API
that wraps Google's Gemini models.

See [PRD.md](PRD.md) for full product/functional requirements.

## Stack

- **Client** — React 18, Vite 5, plain CSS (no UI framework).
- **Server** — Node.js (ESM), Express 5, `@google/genai` (Gemini), Multer for
  uploads.
- **External** — Google Gemini API (text/vision/audio), Wikipedia API
  (destination photos, no key required).

## Project layout

```
client/          React SPA (Vite)
  src/
    components/  UI components (form, persona picker, results, boarding pass, mic/photo buttons)
    data/        Static data (personas)
    utils/       Browser API helpers (speech synthesis)
  vite.config.js Dev server + API proxy config

server/          Express API
  routes/        Route handlers (text, image, audio, document, plan-trip)
  services/      External integrations (Wikipedia destination photo lookup)
  scripts/       One-off scripts (batch image processing)
  ai.js          Gemini client + shared system instruction
  upload.js      Multer disk storage config (uploads/, outputs/)
```

## Prerequisites

- Node.js 18+ (for native `fetch`/`AbortSignal.timeout` used server-side)
- A Google Gemini API key — https://aistudio.google.com/apikey

## Setup

### 1. Server

```bash
cd server
npm install
```

Create `server/.env`:

```
GEMINI_API_KEY=your-gemini-api-key
PORT=3000
```

Run it:

```bash
npm run dev
```

Starts on `http://localhost:3000` (nodemon, auto-restarts on change).

### 2. Client

```bash
cd client
npm install
npm run dev
```

Starts on `http://localhost:5173`. The Vite dev server proxies
`/plan-trip`, `/transcribe-trip-brief`, and `/identify-destination` to
`http://localhost:3000`, so run the server first (or alongside).

Open `http://localhost:5173` in your browser.

## Environment variables

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `GEMINI_API_KEY` | `server/.env` | — (required) | Google GenAI credential |
| `PORT` | `server/.env` | `3000` | API server port |
| `CLIENT_ORIGIN` | server env | `http://localhost:5173` | Allowed CORS origin |

## Scripts

**server/**
- `npm run dev` — start API with nodemon
- `npm run batch:image` — run `scripts/batch-image.js` for batch image processing

**client/**
- `npm run dev` — start Vite dev server
- `npm run build` — production build to `client/dist/`
- `npm run preview` — preview the production build locally

## API endpoints (server)

| Method & path | Purpose |
|---|---|
| `GET /` | Health check |
| `POST /plan-trip` | Generate a structured itinerary from `{ destination, days, budget?, interests?, persona? }` |
| `POST /transcribe-trip-brief` | Extract trip fields from a spoken audio clip (`multipart/form-data`, field `audio`) |
| `POST /identify-destination` | Identify a real-world destination from a photo (`multipart/form-data`, field `image`) |
| `POST /generate-text` | Free-form travel-flavored text completion (not used by the UI) |
| `POST /generate-from-image` | Free-form prompt + image → text, saved to `server/outputs/` (not used by the UI) |
| `POST /generate-from-audio` | Free-form prompt + audio → text, saved to `server/outputs/` (not used by the UI) |
| `POST /generate-from-document` | Free-form prompt + document → text, saved to `server/outputs/` (not used by the UI) |

## Notes

- Voice input requires `MediaRecorder`/`getUserMedia` support and mic
  permission; photo input requires camera/file access. Both degrade
  gracefully — the app is fully usable via the manual form if unsupported or
  denied.
- Uploaded files land in `server/uploads/`; files from the voice/photo trip
  flows are deleted right after processing. Files from the ancillary
  `/generate-from-*` endpoints, and their debug JSON copies in
  `server/outputs/`, are **not** cleaned up automatically.
- No database, auth, or persistence — all trip state lives in client React
  state and is lost on page refresh.

## Production build

```bash
cd client
npm run build
```

Outputs static assets to `client/dist/`. Serve them behind the same origin as
the API (or update `CLIENT_ORIGIN`/the client's fetch base) — the app is not
currently wired with a production reverse-proxy config beyond Vite's dev
proxy.
