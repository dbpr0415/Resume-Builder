# Resume Builder

Web app to create, edit, and download resumes with predefined templates. Stack: **Next.js**, **FastAPI**, **Supabase** (DB + Auth), optional **Claude** for AI.

## Tech Stack

Frontend: Next.js, React, Tailwind, Zod, Axios, @react-pdf/renderer. Backend: FastAPI, SQLAlchemy, Pydantic. Database & Auth: Supabase (PostgreSQL). AI: Anthropic Claude (optional).

## Setup

**Prerequisites:** Node 18+, Python 3.11+, Supabase project.

1. **Supabase:** Create project at supabase.com. In SQL Editor run `supabase/migrations/001_initial_schema.sql` (and `002_fix_template_ids.sql` if present). Copy from Settings → Database: connection URI; from Settings → API: Project URL, anon key, service_role key.
2. **Backend:** `cd backend` → `python -m venv venv` → `source venv/bin/activate` → `pip install -r requirements.txt`. Add `backend/.env` with `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, and optionally `GEMINI_API_KEY` (Claude). Run: `uvicorn app.main:app --reload --port 8000`.
3. **Frontend:** `cd frontend` → `npm install`. Add `frontend/.env.local` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_URL=http://localhost:8000`. Run: `npm run dev`. Open http://localhost:3000.

## Features

Auth (sign up / sign in). Dashboard: list, create, edit, duplicate, delete resumes. 3 templates: Modern & Classic (free), Pro (paid, “Upgrade to unlock” simulated). Template preview. Resume editor: personal info, summary, work experience, education, skills, projects, certifications; live preview; save + auto-save; PDF download. Optional AI: generate summary, improve text, suggest skills (needs Claude key). Input validation (email, phone, URLs, name, location). GitHub link in personal info.

## Assumptions

Pro “Upgrade” is simulated (no real payment). Email/password auth only. AI is optional; app works without it. All data in Supabase; run migrations once. For production deploy, set backend `CORS_ORIGINS` to your frontend URL.
