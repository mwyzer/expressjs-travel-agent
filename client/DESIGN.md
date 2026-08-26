# Travel Agent — Design System

This document captures the visual and UX design language of the Travel Agent
client, as implemented. It exists so new components stay consistent with what's
already built, rather than drifting into a different visual style. See
[PRD.md](../PRD.md) for functional requirements.

## 1. Concept

The product is a single-page trip planner styled as an **airline boarding pass
/ ticket stub**. Every surface borrows a physical airport-document detail —
perforated tear lines, a stub eyebrow label, a barcode, a torn-paper hero edge,
a stamp-like persona picker — so filling out a trip form feels like checking in
for a flight rather than submitting a generic form.

Two visual registers carry the metaphor:
- **Ticket stock** (cream, paper-like) — the input form itself.
- **Boarding pass** (navy, inked) — the live summary panel and the results'
  "Fare Total" bar, standing in for the printed/stamped part of the document.

## 2. Color

Defined as CSS custom properties in `src/index.css`:

| Token | Value | Role |
|---|---|---|
| `--cream` | `#f5f0e6` | Page background, ticket stock, field backgrounds |
| `--cream-dim` | `#ebe3d2` | Secondary cream surface |
| `--navy` | `#1c2b45` | Hero, boarding pass panel, fare total, primary text accents |
| `--navy-soft` | `#263a5c` | Navy variant (reserved for hover/secondary navy surfaces) |
| `--orange` | `#e2601c` | Primary action color — submit button, focus states, links |
| `--gold` | `#efb93c` | Premium accents — eyebrow labels on navy, fare amounts |
| `--slate` | `#5b6b7c` | Secondary/muted text, borders, placeholder-level UI |
| `--stamp-red` | `#c1392b` | Active/selected state (persona stamp), recording/error state |
| `--ink` | `#201a12` | Primary body text on cream |

Rules of use:
- **Orange** is the single primary call-to-action color (submit button, field
  focus ring, hover states on outline buttons). Don't introduce a second
  "primary" color.
- **Stamp red** means *active/selected* or *recording/error* — never used for
  a neutral action. A selected persona stamp and a recording mic both use it
  deliberately, to read as "this is now live/committed."
- **Gold** is reserved for navy backgrounds only (eyebrow labels, fare
  amounts) — it doesn't have enough contrast to use on cream.
- Borders on cream surfaces are navy at low opacity (`rgba(28, 43, 69, 0.1–0.32)`)
  rather than a flat gray, so the whole UI stays tinted toward the navy/cream
  pair instead of drifting to generic gray.

## 3. Typography

Three-family system, each with a distinct job — never mixed within one text role:

| Font | Variable | Used for |
|---|---|---|
| **Big Shoulders Display** (condensed, heavy) | `--font-display` | Headlines, destination name, persona names, submit button — anything that should feel like large printed ticket type |
| **IBM Plex Sans** | `--font-body` | Paragraph copy, summaries, activity list text — normal reading text |
| **IBM Plex Mono** | `--font-mono` | Labels, eyebrows, data values (fare, flight number, stepper count, tags) — anything that should read as a printed/stamped data field |

Practical pattern: any **label** (`field__label`, `pass__label`,
`stub__eyebrow`) is mono, uppercase, letter-spaced ~0.1em, small (0.62–0.78rem).
Any **value tied to that label** (`pass__data`, `budget__value`,
`stepper__value`) is also mono, larger and bolder. Display font is reserved for
things a reader scans as a headline — never body copy, never a label.

## 4. Layout

- Global max-width: **1080px** (`.main`, `.footer`), centered.
- Hero is full-bleed navy, content capped at **880px**.
- Core layout is a two-column `.ticket` grid: form (`1fr`) + boarding pass
  preview (`300px`, sticky at `top: 1.5rem`). Below **760px** it collapses to
  a single column with the pass preview stacked *above* the form (so the
  live summary is visible before scrolling into the fields).
- Cards (`ticket__col`, `day-card`, `hero-photo`) share one surface recipe:
  white background, `1px solid rgba(28,43,69,0.1)` border, `12–14px` radius,
  soft long-shadow (`0 14–18px 30–40px -20 to -24px rgba(28,43,69,0.35–0.4)`).
  Reuse this recipe for any new card-like surface rather than inventing a new
  shadow/radius combination.

## 5. Signature motifs

Reuse these rather than introducing new decorative devices:

- **Perforation (`.perf-row`, `.pass__perf`)** — a dashed border with two
  cream circles cut into the edges, simulating a tear-off ticket stub. Used
  to separate the form from the persona picker, and inside the boarding pass
  to separate the data grid from the fare stub.
- **Barcode (`.barcode`)** — deterministic bars generated from a seed string
  (`destination-days-budget-persona`) in `BoardingPassPreview.tsx`. Decorative
  only (`aria-hidden`), but *should* visibly change as the user edits the
  form, reinforcing "this document updates live."
- **Stamp (`.stamp`)** — persona picker cards. Selecting one adds a red
  border/text color and a slight rotation (`--tilt`, per-card) plus a lift, so
  the active persona looks like it's been ink-stamped onto the ticket at a
  slight angle. Deselecting (clicking the active stamp again) returns it to
  neutral — persona selection is a toggle, not a required radio group.
- **Torn edge (`.hero__tear`)** — a jagged SVG polygon closing out the hero,
  standing in for a perforated ticket edge between the hero and the form.

## 6. Components

### Trip form (ticket stub side)
- **Destination** — large display-font text input (`field__input--lg`).
- **Days** — stepper with navy circular +/- buttons and a mono count.
- **Budget** — range slider with a mono dollar value and a min/max scale row.
- **Interests** — pill tags (navy, removable on click) plus a dashed-outline
  text input for adding new ones and persona-seeded dashed-outline suggestion
  chips. Suggestions swap based on the selected persona.
- **Persona picker** — 3-column grid of stamps (2-column under 640px), see §5.

### Boarding pass preview (right rail / mobile-top)
Live mirror of the form as a navy "document": eyebrow + synthetic flight
number (`TA` + zero-padded day count), destination in display type, a 2×2
data grid (Passenger/Seat/Duration/Class — Class derived from budget via
`budgetClass()`: BUDGET <$1000, STANDARD <$3000, COMFORT <$7000, else
LUXURY), then the fare stub with barcode. This panel has **no interactive
controls** — it's read-only, purely reflective.

### Voice / photo input
Circular icon buttons (`.mic`, `.photo-btn`) with a small state machine
reflected in border/fill color, not just an icon swap: idle (outline) →
recording/uploading (filled red / dimmed+progress cursor) → done (orange) →
error (red) — plus a right-aligned mono status note under the button row for
error/done text. This state-via-color pattern should be reused for any future
async input control rather than adding spinners or toasts.

### Itinerary results
- Optional destination photo banner with mono attribution caption linking to
  the Wikipedia source.
- Summary paragraph in body font, capped at `68ch` for readability.
- "Listen to itinerary" pill button, same outline-button pattern as the
  mic/photo buttons, turning stamp-red while actively speaking.
- Day cards: oversized ghost-navy day number, activity list with orange
  checkmark bullets, optional per-day cost in mono/orange.
- Fare Total bar: navy, matches the boarding-pass panel's material, so the
  final cost figure visually "belongs" to the boarding-pass side of the
  metaphor even though it's rendered in the results column.

## 7. Motion

- Page-level reveal: `rise` keyframe (translateY 14px → 0, opacity 0 → 1,
  `cubic-bezier(0.16, 1, 0.3, 1)`) on the hero and on the results block when
  they mount. Don't add additional entrance animations beyond this one curve.
- Micro-interactions are transform/color only and fast (0.1–0.18s): stamp
  lift-on-hover, button scale-on-active, stepper button color swap.
- `mic-pulse` is the one looping animation (recording indicator) — looping
  motion is reserved for "something is actively happening" states, not
  decoration.
- All animation is disabled under `prefers-reduced-motion: reduce`
  (`src/index.css`) — any new keyframe must be covered by that existing
  global rule (it already blanket-disables via `*`), so no extra work is
  needed per-component.

## 8. Accessibility & degradation notes relevant to design

- Focus state is a single global `:focus-visible` orange outline — don't
  override it per-component.
- Decorative SVGs (barcode, tear edge, perforation) are `aria-hidden`.
- Voice and photo buttons, and the listen control, are feature-detected and
  removed entirely (not just disabled) when the underlying browser API is
  unavailable — the ticket-stub layout was designed to look complete with or
  without them present.
- Color is never the only signal for mic/photo state — each state also has a
  distinct mono status note string ("Listening…", "Couldn't hear that", etc.)
  next to the button.

## 9. Content voice

Copy leans into the airline metaphor without becoming a pun overload:
"Boarding…" (loading), "Gate change — request failed" (error), "Fare Est.",
"Fare Total", "confirm details before you fly" (footer disclaimer). New
user-facing strings should follow this pattern — a real, useful message
first, with a light airline turn of phrase where it fits naturally.
