import logging
import re
import sys
import time

from fastapi import Request
from loguru import logger

_DSN_RE = re.compile(r"postgres(?:ql)?://\S+", re.IGNORECASE)
_UVICORN_LOGGERS = (
    "uvicorn",
    "uvicorn.error",
    "uvicorn.access",
    "uvicorn.asgi",
)


class InterceptHandler(logging.Handler):
    def emit(self, record: logging.LogRecord) -> None:
        try:
            level: str | int = logger.level(record.levelname).name
        except ValueError:
            level = record.levelno
        frame = logging.currentframe()
        depth = 2
        if frame is not None:
            frame = frame.f_back
        while frame is not None and frame.f_code.co_filename == logging.__file__:
            frame = frame.f_back
            depth += 1
        logger.opt(depth=depth, exception=record.exc_info).log(level, "{}", record.getMessage())


def configure_logging(level: str) -> None:
    logger.remove()
    logger.add(
        sys.stdout,
        level=level.upper(),
        serialize=True,
        backtrace=False,
        diagnose=False,
    )
    intercept = InterceptHandler()
    logging.basicConfig(handlers=[intercept], level=logging.NOTSET, force=True)
    for name in _UVICORN_LOGGERS:
        std_logger = logging.getLogger(name)
        std_logger.handlers = [intercept]
        std_logger.propagate = False


def safe_exception_text(exc: BaseException) -> str:
    text = f"{type(exc).__name__}: {exc}"
    return _DSN_RE.sub("postgresql://***", text)


async def log_requests(request: Request, call_next):
    started = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        duration_ms = round((time.perf_counter() - started) * 1000, 1)
        logger.bind(
            method=request.method,
            path=request.url.path,
            duration_ms=duration_ms,
        ).exception(
            "request method={} path={} duration_ms={}",
            request.method,
            request.url.path,
            duration_ms,
        )
        raise
    duration_ms = round((time.perf_counter() - started) * 1000, 1)
    logger.bind(
        method=request.method,
        path=request.url.path,
        status=response.status_code,
        duration_ms=duration_ms,
    ).info(
        "request method={} path={} status={} duration_ms={}",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
    )
    return response
