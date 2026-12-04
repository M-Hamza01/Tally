# Tally backend demo

The FastAPI gateway now connects the dashboard to four device-hosted **demo** provider APIs. The gateway also hosts the Qwen analysis endpoint. These services do not access real Netflix, Spotify, Canva, or Adobe accounts.

## Run the gateway

Install Python 3.12+ and run `pip install -r requirements.txt` from `backend/`. Create a local `backend/.env` based on `.env.example`. Set `QWEN_API_KEY` if you want live AI analysis. For remote demo mode, set a long random `DEMO_SERVICE_TOKEN`, and reachable `*_API_URL` addresses in it. The `.env` file is ignored by Git; never commit or copy these keys to provider devices. `PROVIDER_MODE=remote` is required for actual device-to-device calls. For a fixture-only offline test, explicitly set `PROVIDER_MODE=fixture`.

From `backend/`, start `uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1`. The gateway serves `/api/subscriptions`, `/api/agent/*`, `/api/statement/*`, `/api/ai/analyze`, and provider health routes. The demo hub is mounted at `/demo`.

## Run four provider devices

Install the same requirements on each device. Configure only `DEMO_SERVICE_TOKEN`, `PROVIDER_NAME`, and `PROVIDER_DB_PATH` in that device's environment. Set `PROVIDER_NAME` to exactly one of `netflix`, `spotify`, `canva`, or `adobe`. From `backend/`, start `uvicorn app.provider_server:app --host 0.0.0.0 --port 8101 --workers 1`. All four devices may use port 8101 because their IPs differ. Set the gateway's four `*_API_URL` variables to those four IP/port pairs. Keep the gateway and devices on a trusted LAN/VPN; use HTTPS or a private tunnel across untrusted networks.

## Run the frontend

From `Figma Design/`, run `npm ci` and `npm run dev`, then open `http://localhost:8443/`. Set `VITE_API_URL=http://GATEWAY_IP:8000` in a local frontend `.env` when the browser runs on another device; the default is `http://127.0.0.1:8000` for a one-computer demo. Add the frontend's exact origin to the gateway's `CORS_ORIGINS` comma-separated list. Restart Vite after changing `VITE_API_URL`. Never put the Qwen or provider service keys in a `VITE_` variable or frontend file. The provider sandbox is available from the landing page. The dashboard requires sign-in. `GET /api/subscriptions?refresh=true` reconciles status and receipts from the four provider devices. The dashboard requests Qwen analysis on demand. The cancellation API streams events and exposes task status for recovery.

For a one-computer rehearsal, run the gateway on 8000 and four provider processes on 8101–8104. Give each process its own `PROVIDER_NAME` and `PROVIDER_DB_PATH`. Set the gateway's `NETFLIX_API_URL=http://127.0.0.1:8101`, and likewise Spotify 8102, Canva 8103, Adobe 8104. Environment variables override `.env` values. The gateway and four providers each use one worker because their demo SQLite state uses process-local locks.

## Verify the flow

1. `GET /api/providers/{name}/health` on the gateway must return 200 for each provider. `GET /api/subscriptions` includes one seeded account for each provider.
2. `POST /api/agent/cancel` with `{"subscriptionId":"sub_02","provider":"canva","confirmation":true,"idempotencyKey":"cancel-canva-001"}` queues a task. Read `/api/agent/stream/{taskId}` or `/api/agent/tasks/{taskId}`. The result is based on the remote provider response. A scheduled or pending result remains pending in the gateway; only an immediate cancellation becomes cancelled.
3. `POST /api/ai/analyze` uses Qwen3.8 Flash via its OpenAI-compatible Chat Completions endpoint. The model explains subscription costs; cancellation status comes from the provider demo integration.

The provider demo IDs and exact monthly prices are Netflix `netflix-demo-001` ($15.49), Spotify `spotify-demo-001` ($10.99), Canva `canva-demo-001` ($14.99), and Adobe `adobe-demo-001` ($59.99). The hub's authenticated raw provider API is also available under `/demo/api/*`. Use a unique idempotency key for every distinct operation and repeat that same key after a timeout. Provider state lives in SQLite files; use persistent paths for demos that span restarts.

Run the checks with `python -m unittest backend.tests.test_demo_flow backend.tests.test_gateway_integration backend.tests.test_agent_stream -v` from the repository root with `PYTHONPATH=backend`. The fixture flow in `backend/tests/test_api.py` requires `PROVIDER_MODE=fixture`; the remote integration tests cover the linked services.
