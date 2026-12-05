"""Forward the browser's demo requests to the private Tally service."""

import os

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import StreamingResponse
from starlette.background import BackgroundTask

app = FastAPI(openapi_url=None)


@app.get("/health")
@app.get("/api/subscriptions")
@app.get("/api/auth/me")
@app.get("/api/auth/google/config")
@app.get("/api/auth/google/callback")
@app.get("/api/agent/tasks/{task_id}")
@app.get("/api/agent/stream/{task_id}")
@app.post("/api/auth/login")
@app.post("/api/auth/signup")
@app.post("/api/auth/logout")
@app.post("/api/auth/google")
@app.post("/api/ai/analyze")
async def forward(request: Request):
    base = os.getenv("TALLY_BACKEND_URL")
    if not base:
        raise HTTPException(503, "The Tally backend binding is unavailable.")
    url = httpx.URL(base)
    target = url.copy_with(
        path=url.path.rstrip("/") + request.url.path,
        query=request.url.query.encode(),
    )
    headers = {
        name: request.headers[name]
        for name in ("accept", "authorization", "content-type", "cookie", "origin")
        if name in request.headers
    }
    client = httpx.AsyncClient(timeout=40)
    try:
        upstream = await client.send(
            client.build_request(request.method, target, headers=headers, content=await request.body()),
            stream=True,
        )
    except BaseException as exc:
        await client.aclose()
        if isinstance(exc, httpx.RequestError):
            raise HTTPException(502, "The Tally backend is unavailable.") from exc
        raise

    async def close_upstream():
        await upstream.aclose()
        await client.aclose()

    response = StreamingResponse(
        upstream.aiter_raw(),
        status_code=upstream.status_code,
        background=BackgroundTask(close_upstream),
    )
    response.raw_headers = [
        (name.lower(), value) for name, value in upstream.headers.raw
        if name.lower() in (
            b"content-type", b"content-encoding", b"set-cookie", b"location",
        )
    ]
    response.headers["Cache-Control"] = "no-store"
    return response
