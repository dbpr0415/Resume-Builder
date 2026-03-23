#!/usr/bin/env bash
# Smoke-test all Resume Builder API routes. Usage: ./check_all_endpoints.sh [BASE_URL]
# Default BASE_URL=http://127.0.0.1:8000

set -euo pipefail
BASE="${1:-http://127.0.0.1:8000}"

pass() { echo "  OK  $1"; }
fail() { echo "  FAIL $1"; exit 1; }
warn() { echo "  WARN $1 (may be environment-specific)"; }

echo "=== Resume Builder API — $BASE ==="
echo

code=$(curl -sS -o /tmp/rb_health.json -w "%{http_code}" "$BASE/health") || true
[[ "$code" == "200" ]] && pass "GET /health ($code)" || fail "GET /health expected 200 got $code"

code=$(curl -sS -o /tmp/rb_db.json -w "%{http_code}" "$BASE/db-check") || true
if [[ "$code" == "200" ]]; then
  pass "GET /db-check ($code)"
elif [[ "$code" == "503" ]]; then
  warn "GET /db-check ($code) — database not configured or unreachable"
else
  fail "GET /db-check unexpected $code"
fi

code=$(curl -sS -o /tmp/rb_templates.json -w "%{http_code}" "$BASE/api/templates") || true
[[ "$code" == "200" ]] && pass "GET /api/templates ($code)" || fail "GET /api/templates expected 200 got $code"
count=$(python3 -c "import json; print(len(json.load(open('/tmp/rb_templates.json'))))" 2>/dev/null || echo 0)
[[ "$count" == "3" ]] && pass "  → 3 templates in list" || warn "  → expected 3 templates, got $count"

code=$(curl -sS -o /tmp/rb_t1.json -w "%{http_code}" "$BASE/api/templates/11111111-1111-1111-1111-111111111111") || true
[[ "$code" == "200" ]] && pass "GET /api/templates/{modern-id} ($code)" || fail "GET template by id expected 200 got $code"

code=$(curl -sS -o /dev/null -w "%{http_code}" "$BASE/api/templates/00000000-0000-0000-0000-000000000001") || true
[[ "$code" == "404" ]] && pass "GET /api/templates/{bad-id} → 404" || warn "GET bad template id expected 404 got $code"

code=$(curl -sS -o /dev/null -w "%{http_code}" "$BASE/api/resumes") || true
[[ "$code" == "401" ]] && pass "GET /api/resumes without auth → 401" || warn "GET /api/resumes without auth expected 401 got $code"

code=$(curl -sS -o /dev/null -w "%{http_code}" -X POST "$BASE/api/resumes" -H "Content-Type: application/json" -d '{"template_id":"11111111-1111-1111-1111-111111111111","title":"t"}') || true
[[ "$code" == "401" ]] && pass "POST /api/resumes without auth → 401" || warn "POST /api/resumes without auth expected 401 got $code"

code=$(curl -sS -o /tmp/rb_ai_status.json -w "%{http_code}" "$BASE/api/ai/status") || true
[[ "$code" == "200" ]] && pass "GET /api/ai/status ($code)" || fail "GET /api/ai/status expected 200 got $code"

code=$(curl -sS -o /tmp/rb_ai_sum.json -w "%{http_code}" -X POST "$BASE/api/ai/summary" -H "Content-Type: application/json" -d '{"role":"Dev"}') || true
if [[ "$code" == "200" ]]; then
  pass "POST /api/ai/summary ($code) — AI key configured"
elif [[ "$code" == "503" ]]; then
  warn "POST /api/ai/summary ($code) — GEMINI_API_KEY not set (expected in dev)"
elif [[ "$code" == "429" ]] || [[ "$code" == "502" ]]; then
  warn "POST /api/ai/summary ($code) — upstream AI issue"
else
  warn "POST /api/ai/summary got $code"
fi

code=$(curl -sS -o /dev/null -w "%{http_code}" "$BASE/docs") || true
[[ "$code" == "200" ]] && pass "GET /docs (OpenAPI UI) ($code)" || warn "GET /docs got $code"

code=$(curl -sS -o /dev/null -w "%{http_code}" "$BASE/openapi.json") || true
[[ "$code" == "200" ]] && pass "GET /openapi.json ($code)" || warn "GET /openapi.json got $code"

echo
echo "=== Done ==="
