# Tally — Agent Guide

**Tally** tracks recurring costs and demonstrates cancellation using sample subscriptions. The PRD also describes planned statement review and follow-up checks.

Before making major feature or workflow changes, read:
- [docs/PRD.md](docs/PRD.md) — product scope, behavior rules, and demo acceptance criteria

---

## 1. Repository Structure

```text
Tally/
├── AGENTS.md                  # You are here
├── README.md                  # Overview, architecture, and API summary
├── docs/
│   └── PRD.md                 # Acceptance checklist and product rules
├── Figma Design/              # Frontend (React 19, TypeScript 5.7, Vite 8, Tailwind CSS v4)
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json          # Strict TS, `@/*` -> `./src/*`
│   ├── vite.config.ts         # Dev/preview server on port 8443
│   └── src/
│       ├── main.tsx           # Mounts App and loads index.css
│       ├── App.tsx            # Hash-based router + auth session check
│       ├── index.css          # Tailwind v4 (`@import 'tailwindcss'`), theme tokens, page CSS
│       ├── components/
│       │   ├── agent/         # Agent cancellation terminal / progress modal
│       │   ├── auth/          # Login, signup, Google OAuth UI
│       │   ├── common/        # Brand, ProviderIcon, Logo, Toast
│       │   ├── dashboard/     # Main subscription dashboard, table, metrics, modals
│       │   ├── demo-sites/    # Spotify & Adobe dark-pattern sandbox portals + split view
│       │   ├── landing/       # Landing page and sample subscription preview
│       │   └── ui/            # Button, Input, Dialog, toast primitives
│       ├── data/seedData.ts   # Bundled sample subscriptions and landing FAQs
│       ├── services/api.ts    # REST + SSE client (`VITE_API_URL`, default 127.0.0.1:8000)
│       ├── types/index.ts     # Shared TypeScript types (`Page`, `Subscription`, `User`, etc.)
│       └── utils/formatters.ts
└── backend/                   # Backend (Python 3.12+, FastAPI, SQLite)
    ├── requirements.txt
    ├── .env.example
    ├── app/
    │   ├── main.py            # FastAPI entrypoint, CORS, `/health`, `/demo` mount
    │   ├── demo_hub.py        # Provider gateway & optional Qwen AI analysis
    │   ├── provider_server.py # Simulated Netflix/Spotify/Canva/Adobe provider server
    │   ├── api/routes/        # `auth.py`, `subscriptions.py`, `agent.py`, `statement.py`, `demo.py`
    │   ├── domain/            # Pydantic schemas and domain models
    │   └── services/          # Cancellation orchestrator, statement parser, SQLite repo, adapters
    └── tests/                 # Unit and integration tests
```

---

## 2. Local Commands & Verification

Run commands from the repository root (`Tally/`) unless noted.

### Start Backend (Fixture Mode — no external API keys needed)
```powershell
cd backend
$env:PROVIDER_MODE = 'fixture'
$env:TALLY_DB_PATH = ':memory:'
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Start Frontend
```powershell
cd "Figma Design"
npm ci
npm run dev
```
- Vite runs on `http://localhost:8443` by default (configured in `Figma Design/vite.config.ts`).
- `VITE_API_URL` defaults to `http://127.0.0.1:8000` in `Figma Design/src/services/api.ts`.

### Required Checks Before Finishing Any Change
- **Frontend build & types** (inside `Figma Design/`):
  ```powershell
  npm run build
  npx tsc --noEmit
  ```
- **Backend tests** (from repo root):
  ```powershell
  $env:PYTHONPATH = (Resolve-Path backend).Path
  $env:PROVIDER_MODE = 'fixture'
  $env:TALLY_DB_PATH = ':memory:'
  python -m unittest discover -s backend/tests -v
  ```

---

## 3. Coding Conventions

### Frontend (`Figma Design/`)
- **Exports:** Use **named exports** for components (`export function ComponentName() ...`). Follow the export conventions of the surrounding components.
- **Navigation:** Routing is hash-based inside `src/App.tsx` (`landing`, `login`, `signup`, `app`, `demo-spotify`, `demo-adobe`, `sandbox`). Keep `Page` in `src/types/index.ts` and `getHashPage()` in `src/App.tsx` aligned when adding views.
- **Styling:** Tailwind CSS v4 is configured via `@tailwindcss/vite` and `@import 'tailwindcss'` in `src/index.css` (do not add a Tailwind or PostCSS config file). Existing pages also use semantic classes and theme tokens in `src/index.css` (`--color-paper`, `--color-ink`, and `--color-brand`). Match this visual system.
- **API & Auth:** Put HTTP and SSE calls in `src/services/api.ts`, use `API_BASE_URL`, and include `getAuthHeaders()` + `credentials: "include"`.
- **Formatting & JSX:** `npm run format` runs `oxfmt`. Use double quotes for strings with apostrophes and keep TypeScript strict-mode clean (`tsconfig.json` has `"strict": true`).

### Backend (`backend/`)
- Keep everything working cleanly in `PROVIDER_MODE=fixture` without `QWEN_API_KEY` or separate provider processes.
- Define request/response schemas in `app/domain/`, keep route handlers thin in `app/api/routes/`, and place business rules in `app/services/`.
- Add or update `unittest` coverage in `backend/tests/` whenever changing parsing, cancellation status, task recovery, or follow-up check logic.

---

## 4. Product & Engineering Guardrails

1. **Never fabricate success or evidence:**
   - Queued, pending, failed, or dropped-stream cancellation tasks must **never** be shown as `Cancelled` / confirmed.
   - Dropped SSE connections should recover state from `GET /api/agent/tasks/{taskId}`.
   - Malformed CSV rows must be reported with row numbers and reasons—never replaced with guessed amounts.
2. **Stay within the card-free, deterministic scope:**
   - Do **not** add virtual cards, payment blocking, live bank linking, or browser automation against real third-party merchant accounts.
   - CSV ingestion (`Date,Merchant,Amount,Category`), recurring detection, and post-cancellation follow-up checks rely on deterministic rules. AI explanations (`QWEN_API_KEY`) must stay optional and never override amounts or cancellation states.
3. **Label demo data and projections honestly:**
   - Synthetic provider activity must carry a visible demo label, and calculated savings should be labeled **projected**.
4. **Use Tally branding:**
   - Use Tally in user-facing copy and keep shared storage keys, cookies, environment variables, and tests aligned when changing identifiers.
5. **Security & Git hygiene:**
   - Never commit `.env` files, API keys, `*.sqlite3` databases, `node_modules/`, `dist/`, or real personal bank statements.
