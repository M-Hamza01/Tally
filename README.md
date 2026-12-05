# Tally

Forgotten subscriptions keep charging after people stop using them. Tally brings upcoming renewals into one workspace and demonstrates user-approved cancellation with a simulated status and, when known, an effective date.

Tally is a hackathon prototype. The workspace uses sample data and simulated Netflix, Spotify, Canva, and Adobe accounts. Cancellation starts after user confirmation. Real merchant integrations and automatic cancellation before a deadline are outside this build.

## Judge walkthrough

1. Open Tally and choose **Open workspace**, then **Explore with sample data**. The dashboard shows sample renewals and recurring costs.
2. Choose **Review cancellation** on **Canva Pro**. Choose **Run demo cancellation** to see a confirmed simulation and its effective date.
3. Try **Spotify** to show a scheduled cancellation and its effective date. The workspace records the simulation as pending. New dashboard simulations are saved in the browser.
4. For a quick preview without signing in, choose **Try the cancellation demo** on the landing page. The practice sandbox has scripted Spotify and Adobe flows and keeps its changes local.

React and Vite power the interface. FastAPI handles subscription records and cancellation tasks, SQLite stores demo state, and Server-Sent Events are available for backend demo tasks. Cost analysis uses a local estimate by default. A model provider can be configured separately.

## Run locally

Use Node.js 22.12 or newer on the Node 22 line and Python 3.12 or newer. Start the API from the repository root.

```bash
cd backend
python -m venv .venv
# Activate .venv (PowerShell: .\.venv\Scripts\Activate.ps1)
python -m pip install -r requirements.txt
# PowerShell: $env:PROVIDER_MODE = "fixture"
PROVIDER_MODE=fixture uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1
```

In PowerShell, set the environment variable above and run `uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1`. In a second terminal at the repository root, start the frontend.

```bash
cd "Figma Design"
npm ci
npm run dev
```

Open `http://localhost:8443`. The frontend uses `http://127.0.0.1:8000` by default. The API exposes `/health` and `/docs`.

## Deploy a judge demo with Vercel Services

Import the GitHub repository using its root directory and select the **Services** framework. The root `vercel.json` routes the website to the Vite service and forwards the browser's API requests through a gateway. Vercel injects `TALLY_BACKEND_URL` into the gateway at runtime. Use the same-origin API in this configuration. [Vercel Services overview](https://vercel.com/docs/services)

Run `vercel dev --local` from the repository root to start the services together. The backend uses fixture providers and in-memory SQLite by default on this entry point. Account sessions and backend records can reset between function instances. The browser cancellation simulation remains in browser storage. Use sample data for this deployment. [Vercel Functions runtimes](https://vercel.com/docs/functions/runtimes)

Open the deployment's `/health`, then use **Open workspace** and **Explore with sample data** from the site. If you enable Google OAuth, set `FRONTEND_URL` and `GOOGLE_REDIRECT_URI` to the public Vercel origin and the exact public callback URL.

## Deploy a judge demo with Vercel and Render

Push the reviewed branch to GitHub and select the same branch for both services. Use sample data and a fresh database. Accounts share a single workspace, and the subscription and cancellation endpoints currently lack per-user access controls. Keep real credentials and financial data out of this deployment.

### Render API

Create a Python Web Service and configure these settings. [Render FastAPI deployment guide](https://render.com/docs/deploy-fastapi)

| Setting | Value |
| --- | --- |
| Root directory | `backend` |
| Build command | `pip install -r requirements.txt` |
| Start command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1` |
| Health check path | `/health` |
| Environment | `PROVIDER_MODE=fixture`, `TALLY_DB_PATH=:memory:` |

Set `AUTH_PEPPER` and `DEMO_SERVICE_TOKEN` to long, random values in Render. Leave Google OAuth and external model keys unset for the sample flow. Confirm the Render URL returns a healthy response at `/health`.

### Vercel frontend

Import the same GitHub repository. Set the root directory to `Figma Design`, the framework preset to Vite, the install command to `npm ci`, the build command to `npm run build`, and the output directory to `dist`. Use Node.js 22 and set `VITE_API_URL` to the Render API origin, without a trailing slash. Deploy the frontend. [Vercel Vite guide](https://vercel.com/docs/frameworks/frontend/vite) · [Vercel root directories](https://vercel.com/docs/monorepos)

Back in Render, set both `FRONTEND_URL` and `CORS_ORIGINS` to the exact Vercel origin, for example `https://your-tally-project.vercel.app`. Redeploy the API. Open the Vercel URL in a private browser window and run the judge walkthrough. Changes to `VITE_API_URL` require a frontend rebuild.

In-memory demo state resets whenever the API process restarts. Render's free service can also spin down when idle, so load the demo before presenting. [Render free service limits](https://render.com/docs/free)

## Development

- [Product requirements](docs/PRD.md) describe planned hackathon scope.
- [Backend guide](backend/README.md) covers the optional multi-device provider simulation.
- From `backend/`, run `python -m unittest discover -s tests -v` with `PROVIDER_MODE=fixture` and `DB_PATH=:memory:`.
- From `Figma Design/`, run `npx tsc --noEmit` and `npm run build`.

The new default SQLite file is `backend/tally.sqlite3`. If you have an existing database, back it up first and point `TALLY_DB_PATH` at it to retain records. Existing password hashes require their original `AUTH_PEPPER`. Use a fresh database to seed the new demo account, and sign in again after the browser session key changes.

[MIT license](LICENSE)
