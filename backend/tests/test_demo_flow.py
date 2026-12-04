"""End-to-end contract checks with local ASGI clients and mocked model requests."""

import os
import tempfile
import unittest
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

from app import demo_hub, provider_server
from app.demo_common import PROVIDERS


class DemoFlowTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.env = patch.dict(os.environ, {
            "DEMO_SERVICE_TOKEN": "test-shared-token",
            "PROVIDER_DB_PATH": os.path.join(self.temp.name, "provider.sqlite3"),
            "NETFLIX_API_URL": "http://netflix.local",
            "SPOTIFY_API_URL": "http://spotify.local", "CANVA_API_URL": "http://canva.local",
            "ADOBE_API_URL": "http://adobe.local",
        })
        self.env.start()
        self.hub = TestClient(demo_hub.app)
        self.provider = TestClient(provider_server.app)
        self.headers = {"Authorization": "Bearer test-shared-token"}

    def tearDown(self):
        self.env.stop()
        self.temp.cleanup()

    def test_four_provider_cancel_contracts_and_retries(self):
        for name, expected in (("netflix", "scheduled"), ("spotify", "scheduled"),
                               ("canva", "cancelled"), ("adobe", "pending")):
            with self.subTest(name=name):
                os.environ["PROVIDER_NAME"] = name
                os.environ["PROVIDER_DB_PATH"] = os.path.join(self.temp.name, f"{name}.sqlite3")
                sub_id = PROVIDERS[name]["subscription_id"]
                url = f"/v1/subscriptions/{sub_id}/cancel"
                payload = {"idempotency_key": f"cancel-{name}-0001", "confirmed": True}
                self.assertEqual(self.provider.get(f"/v1/subscriptions/{sub_id}", headers=self.headers).json()["status"], "active")
                first = self.provider.post(url, headers=self.headers, json=payload)
                self.assertEqual(first.status_code, 200)
                self.assertEqual(first.json()["status"], expected)
                self.assertEqual(self.provider.post(url, headers=self.headers, json=payload).json(), first.json())
                self.assertEqual(self.provider.get(f"/v1/subscriptions/{sub_id}", headers=self.headers).json()["status"], expected)

    def test_qwen_uses_requested_model(self):
        os.environ["QWEN_API_KEY"] = "test-only-key"
        answer = httpx.Response(200, json={"choices": [{"message": {"content": "{\"risk_score\":40}"}}]},
                                request=httpx.Request("POST", "https://maas.qwencloudapi.com/compatible-mode/v1/chat/completions"))
        with patch("httpx.post", return_value=answer) as post:
            reply = self.hub.post("/api/ai/analyze", headers=self.headers, json={
                "provider": "netflix", "monthly_cost_cents": 1549, "category": "entertainment"})
        self.assertEqual(reply.status_code, 200)
        self.assertEqual(reply.json()["model"], "qwen3.8-flash")
        self.assertEqual(post.call_args.args[0], "https://maas.qwencloudapi.com/compatible-mode/v1/chat/completions")
        self.assertEqual(post.call_args.kwargs["json"]["model"], "qwen3.8-flash")

if __name__ == "__main__":
    unittest.main()
