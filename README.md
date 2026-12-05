# Tally

**Softcom ’27 Hackathon · Jugaad 2.0**

[Open the deployed app](https://tally-six-chi.vercel.app/) · [Try the public sandbox](https://tally-six-chi.vercel.app/#sandbox)

## User and problem

Tally is for university students on a fixed monthly budget who pay for several streaming, design, or study subscriptions. Renewal dates are spread across provider accounts, so students can miss a renewal for a service they no longer use. When they do remember, warning screens and retention offers can add steps before they can cancel.

## Solution and theme fit

Tally puts recurring costs and upcoming renewals in one browser workspace. Students can review a cancellation before confirming it and see the simulated outcome and effective date. The public sandbox lets them practice common cancellation flows with sample Spotify and Adobe accounts.

For **Jugaad 2.0**, Tally focuses on minimal setup and infrastructure. The demo runs in a regular browser using sample data, without bank linking, provider credentials, or a paid AI service. The dashboard runs cancellation simulations and stores results in the browser after the workspace loads. The deployed site and sample-workspace sign-in require a connection.

## Outcome and impact

The intended outcome is that a student can spot a renewal, decide whether to keep the subscription, and tell a finished cancellation from one that is still pending. The sample Canva Pro plan costs $14.99 per month, so the demo shows $179.88 in projected annual savings after a confirmed simulation. Spotify shows a scheduled outcome and stays marked pending in the sample workspace. Those results demonstrate the status workflow. Actual provider cancellations and realized savings are outside the demo.

## Judge walkthrough

1. Open the live app and select **Try the cancellation demo**. This public sandbox works without signing in. In the Adobe flow, choose **Cancel plan**, then **Continue to cancellation** to see a sample retention offer.
2. In the full dashboard, choose **Open workspace → Explore with sample data**. This starts a demo session without asking for personal credentials. Review monthly spend and upcoming renewals.
3. Select **Review cancellation → Run demo cancellation** on **Canva Pro**. Check the effective date and the **Browser simulation** source, then open **View history**.
4. Run the same action on **Spotify**. The dialog reports a scheduled cancellation, and the dashboard records it as pending.

## Technical documentation

| Component | Implementation |
| --- | --- |
| Web app | React, TypeScript, and Vite. The dashboard records user-approved simulations in browser storage and shows confirmed, scheduled, and pending outcomes. |
| Public gateway | FastAPI forwards supported same-origin requests to the private backend using a Vercel runtime service binding. |
| Backend | FastAPI supplies demo authentication and synthetic subscriptions. The Vercel demo uses in-memory SQLite, so backend sessions and records may reset between function instances. |
| Provider behavior | The dashboard uses deterministic browser simulations. The backend also supports fixture adapters and Server-Sent Events for local provider demo tasks. Cost analysis can run with a local estimate. |

The hosted workspace uses sample data. The public gateway excludes bank statement uploads. The app does not cancel real subscriptions or schedule unattended cancellations.

## Submission checklist

- **Video** — 5–10 minutes covering the specific user, problem, solution, impact, and a working demo. Upload it to Google Drive and verify it opens with **Anyone with the link → Viewer**.
- **GitHub** — complete source code and supporting materials accessible to judges.
- **Technical documentation** — implementation, technology, and Jugaad 2.0 fit are documented above.
- **Deployment** — the organizers require a live app judges can use without logging in. The sandbox is public. The dashboard currently starts a sample session.
- **Word submission** — include the team name, selected track, GitHub link, live deployment link, and Google Drive video link.

## Attribution

Tally was adapted from the [original MIT-licensed SubSlayer AI project](https://github.com/hashamtanveer-41/SubSlayer-AI). The Tally work includes a redesigned interface, a card-free demo, browser-based cancellation outcomes, and a deployment with a public gateway and private backend. The [license](LICENSE) preserves the original copyright notice.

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
