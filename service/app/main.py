from contextlib import asynccontextmanager

from fastapi import FastAPI
from loguru import logger

from app.api.router import api_router
from app.core.config import get_settings
from app.core.logging import configure_logging, log_requests
from app.db.pool import close_pool, create_pool


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    configure_logging(settings.log_level)
    logger.info("API starting")
    pool = await create_pool(settings)
    app.state.pool = pool
    try:
        yield
    finally:
        logger.info("API shutting down")
        await close_pool(pool)
        app.state.pool = None


def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging(settings.log_level)
    app = FastAPI(title="Supply Chain IQ", lifespan=lifespan)
    app.middleware("http")(log_requests)
    app.include_router(api_router)
    return app


app = create_app()
