# Apna Punjab — Frontend (prototype)

Next.js 16 (App Router) + Tailwind CSS v4 + motion + lucide-react + Leaflet/OpenStreetMap.
Frontend only: **all data is mock** (`src/lib/data.ts`, `src/lib/staffData.ts`), no login yet.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Design rules (low-literacy first)
- Every action = big icon + colour + short word. A 🔊 **Listen** button reads text aloud (Web Speech API).
- English / **اردو** toggle (full RTL, Nastaliq font) — `src/lib/i18n.tsx`.
- Danger levels P0 (Khatra) … P3 always shown with colour **and** a readable reason.
- **Madadgar** floating assistant on every page (`src/components/Assistant.tsx`). Its `reply()` function is rule-based now — swap in the real AI agent there.

## Pages
| Citizen | |
|---|---|
| `/` | Home: tap-and-speak button, 1122 emergency strip, 3 steps, categories, Khatra lane, tracking demo, proof-of-fix slider, honest KPIs, live map |
| `/report` | 6-step wizard: category → photo/video → voice note (+ risk cues) → GPS + draggable map pin → duplicate "me too" check → AI summary & confirm |
| `/track`, `/track/[id]` | My reports; full case tracking: icon progress, SLA countdown, owner dept, why-this-level, before/after, timeline, confirm Yes/Partly/No, trust rating |
| `/map` | Public map of cases, filters, P0 danger alert banner |
| `/profile` | Citizen profile: reports, notifications, badges, privacy settings |

| Department / staff (`/staff/*`) | |
|---|---|
| `/staff` | Role chooser + department picker |
| `/staff/dept/[dept]` | Supervisor dashboard (wasa, mcf, fesco, cw, fda, society) |
| `/staff/dept/[dept]/case/[id]` | Case detail: assign, reject with reason, lower severity (written reason) |
| `/staff/officer`, `/staff/officer/proof/[id]` | Field officer tasks; live-camera proof with original-photo overlay |
| `/staff/triage` | District triage desk (unclear ownership, jurisdiction map) |
| `/staff/reviewer` | AI-unsure queue, before/after review, fraud flags |
| `/staff/admin` | Departments, SLA rules, categories, matching distances, map layers |
| `/staff/profile` | Staff profile (separate from citizen profile) |

## Swap-in points for backend / AI
- `src/lib/data.ts` → replace with API calls.
- Report wizard `submit()` and `predicted` (severity) → backend triage endpoint.
- Map uses OpenStreetMap (no key). To use Google Maps, replace `src/components/map/LeafletMap.tsx`.

Photos: Unsplash (free licence), stored in `public/images`.
