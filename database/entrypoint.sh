#!/bin/bash
# Start Postgres, then reload the hub schema and demo data on every boot.
set -euo pipefail

docker-entrypoint.sh postgres &
child=$!

shutdown() {
  kill -TERM "$child" 2>/dev/null || true
  wait "$child" 2>/dev/null || true
}
trap shutdown TERM INT

ready=0
for _ in $(seq 1 90); do
  if pg_isready -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" >/dev/null 2>&1; then
    ready=1
    break
  fi
  if ! kill -0 "$child" 2>/dev/null; then
    wait "$child"
    exit $?
  fi
  sleep 1
done

if [ "$ready" -ne 1 ]; then
  echo "database did not become ready" >&2
  shutdown
  exit 1
fi

rm -f /tmp/hub_ready

load_sql() {
  psql -v ON_ERROR_STOP=1 --username "${POSTGRES_USER}" --dbname "${POSTGRES_DB}" -f "$1"
}

if ! load_sql /opt/hub/01_schema.sql \
  || ! load_sql /opt/hub/02_seed.sql \
  || ! load_sql /opt/hub/03_views.sql; then
  echo "hub reload failed" >&2
  shutdown
  exit 1
fi

touch /tmp/hub_ready
wait "$child"
