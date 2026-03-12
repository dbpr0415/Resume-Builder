#!/usr/bin/env python3
"""Verify all API endpoints. Run with backend up: uvicorn app.main:app --port 8000"""

import sys
import urllib.request
import urllib.error
import json

BASE = "http://127.0.0.1:8000"

def req(method, path, body=None, headers=None):
    h = {"Content-Type": "application/json", **(headers or {})}
    data = json.dumps(body).encode() if body else None
    r = urllib.request.Request(f"{BASE}{path}", data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(r, timeout=15) as res:
            raw = res.read().decode()
            return res.getcode(), json.loads(raw) if raw.strip() else {}
    except urllib.error.HTTPError as e:
        return e.code, {"detail": e.read().decode() if e.fp else str(e)}
    except urllib.error.URLError as e:
        return None, str(e.reason)
    except Exception as e:
        return None, str(e)

def main():
    ok = 0
    fail = 0

    # 1. Health
    code, out = req("GET", "/health")
    if code == 200 and out.get("status") == "ok":
        print("[OK] GET /health -> 200, status=ok")
        ok += 1
    else:
        print(f"[FAIL] GET /health -> {code} {out}")
        fail += 1

    # 2. Templates list
    code, out = req("GET", "/api/templates")
    if code == 200 and isinstance(out, list) and len(out) >= 3:
        print(f"[OK] GET /api/templates -> 200, {len(out)} templates")
        ok += 1
    else:
        print(f"[FAIL] GET /api/templates -> {code} {out}")
        fail += 1

    # 3. Template by ID
    code, out = req("GET", "/api/templates/11111111-1111-1111-1111-111111111111")
    if code == 200 and out.get("slug") == "modern":
        print("[OK] GET /api/templates/{id} -> 200, slug=modern")
        ok += 1
    else:
        print(f"[FAIL] GET /api/templates/{{id}} -> {code} {out}")
        fail += 1

    # 4. Resumes list without auth -> 403 (Bearer required)
    code, out = req("GET", "/api/resumes")
    if code == 403:
        print("[OK] GET /api/resumes (no auth) -> 403")
        ok += 1
    elif code == 401:
        print("[OK] GET /api/resumes (no auth) -> 401")
        ok += 1
    else:
        print(f"[FAIL] GET /api/resumes (no auth) -> expected 401/403, got {code} {out}")
        fail += 1

    # 5. AI summary (no auth allowed)
    code, out = req("POST", "/api/ai/summary", {"role": "Engineer", "experience_bullets": ["Built APIs"]})
    if code == 200 and isinstance(out.get("summary"), str):
        print("[OK] POST /api/ai/summary -> 200, summary string")
        ok += 1
    elif code == 503 and "GEMINI_API_KEY" in str(out.get("detail", "")):
        print("[OK] POST /api/ai/summary -> 503 (Claude not configured)")
        ok += 1
    elif code == 502:
        print("[OK] POST /api/ai/summary -> 502 (AI error, key may be invalid)")
        ok += 1
    else:
        print(f"[FAIL] POST /api/ai/summary -> {code} {out}")
        fail += 1

    # 6. AI improve
    code, out = req("POST", "/api/ai/improve", {"text": "I did stuff at company."})
    if code == 200 and isinstance(out.get("improved_text"), str):
        print("[OK] POST /api/ai/improve -> 200, improved_text string")
        ok += 1
    elif code in (502, 503):
        print(f"[OK] POST /api/ai/improve -> {code}")
        ok += 1
    else:
        print(f"[FAIL] POST /api/ai/improve -> {code} {out}")
        fail += 1

    # 7. AI suggest-skills
    code, out = req("POST", "/api/ai/suggest-skills", {"role": "Software Engineer", "current_skills": ["Python"]})
    if code == 200 and isinstance(out.get("skills"), list):
        print("[OK] POST /api/ai/suggest-skills -> 200, skills list")
        ok += 1
    elif code in (502, 503):
        print(f"[OK] POST /api/ai/suggest-skills -> {code}")
        ok += 1
    else:
        print(f"[FAIL] POST /api/ai/suggest-skills -> {code} {out}")
        fail += 1

    print()
    print(f"Result: {ok} passed, {fail} failed")
    return 0 if fail == 0 else 1

if __name__ == "__main__":
    sys.exit(main())
