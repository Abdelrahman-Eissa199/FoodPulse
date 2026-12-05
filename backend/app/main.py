import logging
import os
from contextlib import asynccontextmanager

os.environ.setdefault("LOKY_MAX_CPU_COUNT", str(os.cpu_count() or 1))

from fastapi import FastAPI  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402
from fastapi.staticfiles import StaticFiles  # noqa: E402

from .config import settings  # noqa: E402
from .database import Base, engine  # noqa: E402
from .ml.registry import registry  # noqa: E402
from .routers import analytics, meta, predictions, prices  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    registry.load(settings.models_dir)
    yield


app = FastAPI(
    title="FoodPulse API",
    description="Food market analysis and price forecasting platform",
    version="0.1.0",
    lifespan=lifespan,
)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["*"], allow_headers=["*"])

@app.middleware("http")
async def no_cache_frontend(request, call_next):
    # During development, always serve the latest HTML/CSS/JS (browsers revalidate via ETag)
    response = await call_next(request)
    if not request.url.path.startswith("/api"):
        response.headers["Cache-Control"] = "no-cache"
    return response


for r in (meta.router, prices.router, analytics.router, predictions.router):
    app.include_router(r)

# Serve the frontend from the same server: http://localhost:8000/
if settings.frontend_dir.exists():
    app.mount("/", StaticFiles(directory=settings.frontend_dir, html=True), name="frontend")
