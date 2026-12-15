import os

import psycopg
from fastapi import FastAPI, HTTPException

app = FastAPI(title="Supply Chain IQ")


def database_url() -> str:
    user = os.environ["POSTGRES_USER"]
    password = os.environ["POSTGRES_PASSWORD"]
    host = os.environ.get("POSTGRES_HOST", "database")
    port = os.environ.get("POSTGRES_PORT", "5432")
    name = os.environ["POSTGRES_DB"]
    return f"postgresql://{user}:{password}@{host}:{port}/{name}"


@app.get("/health")
def health():
    try:
        with psycopg.connect(database_url(), connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
                cur.fetchone()
    except Exception as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {"status": "ok"}
