"""Start the sample-data backend with writable, instance-local storage."""

import os

os.environ.setdefault("PROVIDER_MODE", "fixture")
if not os.getenv("DB_PATH"):
    os.environ.setdefault("TALLY_DB_PATH", ":memory:")

from app.main import app
