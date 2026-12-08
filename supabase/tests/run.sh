#!/usr/bin/env bash
# Uso: DATABASE_URL=postgres://... ./supabase/tests/run.sh  (base VACÍA y desechable, Postgres 15+)
set -euo pipefail
cd "$(dirname "$0")"
psql "$DATABASE_URL" -q -v ON_ERROR_STOP=1 -f stub.sql -f ../migrations/0001_init.sql -f ../migrations/0002_clinical_modules.sql -f ../migrations/0003_api_grants.sql -f test.sql
