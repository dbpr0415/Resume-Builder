# Resume Builder

Web app to create, edit, and download professional resumes with predefined templates. Sign up, manage multiple resumes, pick Modern, Classic, or Pro layout, and optionally use AI for summary and bullet improvements.

## Tech stack

- **Frontend:** Next.js, React, Tailwind CSS, Zod, Axios, @react-pdf/renderer, Supabase client
- **Backend:** FastAPI, SQLAlchemy, Pydantic, Uvicorn
- **Database & auth:** Supabase (PostgreSQL, Auth)
- **AI (optional):** Anthropic Claude

## Setup

**Prerequisites:** Node 18+, Python 3.11+, Supabase project.

1. **Supabase** — Create project at supabase.com. Run `supabase/migrations/001_initial_schema.sql` and `002_fix_template_ids.sql` in SQL Editor. Copy Database connection URI and API keys (Settings → Database, Settings → API).

2. **Backend** — `cd backend` → `python -m venv venv` → `source venv/bin/activate` → `pip install -r requirements.txt`. Add `.env` with `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, optional `GEMINI_API_KEY`. Run: `uvicorn app.main:app --reload --port 8000`.

3. **Frontend** — `cd frontend` → `npm install`. Add `.env.local` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_URL=http://localhost:8000`. Run: `npm run dev`. Open http://localhost:3000.

Production deploy: see **DEPLOY.md**.

## Features

- Auth (sign up / sign in)
- Dashboard: list, create, edit, duplicate, delete resumes
- Three templates: Modern & Classic (free), Pro (simulated upgrade)
- Editor: personal info, summary, experience, education, skills, projects, certifications; live preview; save & auto-save; PDF download
- Optional AI: generate summary, improve text, suggest skills (needs Claude key)
- Validation: name, email, phone, URLs, location, GitHub link

## Assumptions

- Pro “Upgrade” is simulated (no real payment).
- Email/password auth only.
- AI is optional; app works without it.
- Data in Supabase; run migrations once.
- Production: set backend `CORS_ORIGINS` to frontend URL; add frontend URL in Supabase Auth URL config.
