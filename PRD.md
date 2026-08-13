# Travel Agent — Product Requirements Document

## 1. Overview

Travel Agent is a web app that generates a day-by-day travel itinerary from a
small set of trip inputs — destination, trip length, budget, traveler
"persona," and free-text interests. Inputs can be provided by typing, by
speaking a natural-language description of the trip, or by uploading/taking a
photo of a place. The product is styled as an airline boarding pass /
ticket-stub metaphor throughout the UI.

The system consists of:
- **`client/`** — a React 18 + Vite single-page app.
- **`server/`** — a Node/Express API that wraps Google's Gemini API
  (`@google/genai`) for text, vision, and audio understanding, plus a
  Wikipedia lookup for destination photos.

## 2. Goals

- Let a user go from "I want a trip" to a structured, day-by-day itinerary in
  under a minute, with as little manual form-filling as possible.
- Support three equivalent input modes — typed form, voice, photo — that all
  populate the same underlying trip fields.
- Produce itineraries that are specific and actionable (named places,
  durations, rough costs), not generic travel-blog filler.
- Keep the experience playful and cohesive via a consistent "boarding
  pass" visual theme.

## 3. Non-Goals

- No user accounts, authentication, or persistence of trips across sessions
  (nothing is saved server-side per-user beyond ephemeral debug output files).
- No real booking, pricing, or inventory integration (flights, hotels) — cost
  estimates are AI-generated approximations only.
- No multi-turn conversational refinement of an itinerary (each submission is
  a single, one-shot generation).
- No payment processing.

## 4. Users

- A single self-service traveler planning a leisure trip, using a phone or
  desktop browser, who wants a quick, opinionated starting itinerary rather
  than a blank page.

## 5. System Architecture

```
client (React/Vite, :5173)  --proxy-->  server (Express, :3000)  -->  Gemini API
                                                                  -->  Wikipedia API
```

- Dev proxy (`client/vite.config.js`) forwards `/plan-trip`,
  `/transcribe-trip-brief`, and `/identify-destination` to the API server.
- The server holds the Gemini API key (`GEMINI_API_KEY` in `server/.env`) and
  is the only component that talks to Gemini; the client never calls Gemini
  directly.
- Uploaded audio/images are written to `server/uploads/` via Multer and
  deleted after processing for the voice/photo flows; some routes also persist
  a JSON copy of the AI response to `server/outputs/` for debugging.

## 6. Functional Requirements

### 6.1 Trip input form (`client/src/components/TripForm.jsx`)
- **Destination** — required free-text field.
- **Duration** — stepper, 1–30 days.
- **Budget** — slider, $200–$12,000 in $100 increments, formatted as USD.
- **Interests** — free-text tag entry (press Enter/comma or blur to commit a
  tag); tags are removable; persona-specific suggested interests are offered
  as one-click add buttons.
- **Traveler persona** — single-select grid of 6 personas (see 6.4); selecting
  the active persona again deselects it.
- Submitting requires at least a non-empty destination; the submit button is
  disabled otherwise or while a request is in flight.

### 6.2 Voice input (`MicButton.jsx` → `POST /transcribe-trip-brief`)
- Records up to 12 seconds of audio via `MediaRecorder` (feature-detected;
  hidden entirely on unsupported browsers/no `getUserMedia`).
- Uploads the clip to the server, which sends it to Gemini with a
  structured-output schema to extract: `destination`, `days`, `budget`,
  `persona` (mapped to one of 6 fixed codes, never spoken literally by the
  user), and `interests`.
- Server returns 422 if no coherent trip was heard (silence, filler, off-topic
  speech) or if no usable fields were extracted.
- On success, extracted fields overwrite/merge into the form (days clamped to
  ≤30, budget clamped to $200–$12,000), and the result is read back to the
  user via speech synthesis and shown as a transient status message.
- On mic-permission denial or transcription failure, the user is prompted to
  fill the field in manually — voice is a shortcut, never a hard requirement.

### 6.3 Photo destination lookup (`PhotoButton.jsx` → `POST /identify-destination`)
- Lets the user pick/capture a photo (`capture="environment"` for mobile
  camera).
- Server sends the image to Gemini with `temperature: 0` and a structured
  schema (`identified: boolean`, `destination?: string`) asking it to name the
  place as "City, Country" only if it's a clearly recognizable real
  destination — no guessing on ambiguous scenes.
- Server returns 422 if no destination is recognized.
- On success, the destination field is populated, spoken back to the user, and
  the uploaded file is deleted.

### 6.4 Traveler personas (`client/src/data/personas.js`)
Six fixed personas, each with a code, name, one-line description, an icon, and
seed interest suggestions:
| Code | Name | Seed interests |
|---|---|---|
| ADV | Adventurer | hiking, outdoor adrenaline, off-the-beaten-path |
| RLX | Relaxer | beaches, spa & wellness, low-key pace |
| CUL | Culture Seeker | history, museums, architecture |
| FOD | Foodie | local food, markets, wine & drinks |
| LUX | Luxury | fine dining, private tours, 5-star stays |
| BKP | Backpacker | hostels, budget transit, meeting travelers |

Persona selection is optional and, when set, is passed to the itinerary
generator to steer pacing, activity type, and tone.

### 6.5 Itinerary generation (`POST /plan-trip`)
- Required: `destination`, `days`. Optional: `budget`, `interests`, `persona`.
- Server builds a natural-language prompt from these fields and calls Gemini
  with a structured-output JSON schema requiring: `destination`, `summary`,
  `days[]` (each with `day`, `title`, `activities[]`, optional
  `estimatedCostUsd`), and an optional `estimatedTotalCostUsd`.
- In parallel, the server fetches a representative destination photo from the
  Wikipedia API (best-effort; failures/timeouts silently yield no photo) and
  attaches it (`url`, `title`, `sourceUrl`) to the response.
- Returns `400` if `destination`/`days` are missing, `500` on generation
  failure.

### 6.6 Itinerary results display (`ItineraryResults.jsx`)
- Shows the destination photo (with Wikipedia attribution link) when
  available, the AI-written summary, and a numbered list of day cards, each
  with a title, activity bullet list, and optional per-day cost.
- Shows a total "Fare Total" when the model provides
  `estimatedTotalCostUsd`.
- A "Listen to itinerary" control (`ListenButton.jsx`) reads the full
  itinerary aloud via the Web Speech API, composing a script from the summary,
  each day's title/activities/cost, and the total; hidden entirely if speech
  synthesis is unsupported.

### 6.7 Boarding pass preview (`BoardingPassPreview.jsx`)
- Live-updating visual summary of the in-progress form styled as an airline
  boarding pass: destination, a synthetic "flight number" from day count,
  persona as "Passenger"/"Seat," a derived fare class from budget
  (`BUDGET`/`STANDARD`/`COMFORT`/`LUXURY`), the budget as "Fare Est.," and a
  decorative barcode deterministically generated from the current form
  values.

### 6.8 Ancillary AI endpoints (present, not wired into the main flow)
The server exposes general-purpose AI endpoints not directly used by the
current UI, presumably for testing/future features:
- `POST /generate-text` — free-form travel-flavored text completion from a
  prompt.
- `POST /generate-from-image` — free-form prompt + image → text (saved to
  `outputs/`).
- `POST /generate-from-audio` — free-form prompt + audio → transcription/text
  (saved to `outputs/`).
- `POST /generate-from-document` — free-form prompt + document → text (saved
  to `outputs/`).
- `scripts/batch-image.js` — standalone script for batch image processing.

## 7. Non-Functional Requirements

- **Latency**: itinerary generation should return well within typical
  synchronous-request expectations (~seconds); the "Boarding…" submit-button
  state should communicate the wait.
- **Graceful degradation**: voice input, photo input, and text-to-speech
  playback are all optional enhancements — the app must remain fully usable
  via the manual form when the browser lacks `MediaRecorder`, `getUserMedia`,
  or `speechSynthesis`, or when a mic/camera request fails.
- **No fabrication**: AI extraction (voice trip-brief, photo destination) must
  not invent fields it didn't actually hear/see — enforced via prompt
  instructions and `temperature: 0` on the extraction calls.
- **CORS**: server restricts cross-origin access to `CLIENT_ORIGIN`
  (default `http://localhost:5173`).
- **Footer disclaimer**: itineraries are AI-generated and are explicitly
  flagged to users as needing confirmation before acting on them ("Plans
  generated by AI — confirm details before you fly").

## 8. Data & Storage

- No database. All state is client-side React state, lost on refresh.
- `server/uploads/` — temporary storage for uploaded audio/image files
  (Multer disk storage, timestamp-prefixed filenames); files from the voice
  trip-brief and photo-identify flows are deleted immediately after
  processing. Files from the ancillary `/generate-from-*` endpoints are
  **not** currently cleaned up.
- `server/outputs/` — debug JSON dumps of prompt/response pairs from the
  ancillary endpoints; grows unbounded over time (no retention policy).

## 9. Configuration

| Variable | Location | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | `server/.env` | Google GenAI API credential |
| `PORT` | `server/.env` | API server port (defaults to 3000) |
| `CLIENT_ORIGIN` | server env | Allowed CORS origin (defaults to `http://localhost:5173`) |

Model in use: `gemini-3.5-flash-lite` (`server/ai.js`), with a shared
`travelSystemInstruction` steering all conversational responses toward
practical, specific travel advice.

## 10. Known Gaps / Risks

- `server/outputs/` and non-cleaned-up uploads from ancillary endpoints will
  grow unbounded — needs a retention/cleanup policy before production use.
- No rate limiting or abuse protection on any endpoint (image/audio uploads in
  particular are unbounded in size/frequency).
- No automated tests on either client or server (`npm test` is a stub on the
  server; no test setup on the client).
- No auth — anyone with network access to the server can call the Gemini-backed
  endpoints, which is a cost-exposure risk if deployed publicly as-is.
- Wikipedia photo lookup has no relevance/quality guarantee beyond "best
  text-search match" — can occasionally attach a wrong or unrelated image.
- Persona is passed to the model as a formatted string, not the code, so
  itinerary tone consistency depends on prompt phrasing rather than a strict
  contract.

## 11. Success Metrics (suggested, not currently instrumented)

- % of sessions that reach a generated itinerary after starting the form.
- Split of submissions by input mode (typed vs. voice vs. photo-assisted).
- Voice/photo recognition failure rate (422 responses / total attempts).
- Time-to-itinerary (form start → results rendered).
