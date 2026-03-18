# Email Automation & Reminder System (ZIP)

This archive contains a complete deploy-ready project:
- Backend (FastAPI) + Worker (scheduler & sender)
- Frontend (Next.js)
- Postgres migrations, Dockerfiles, render.yaml, Postman collection

## Quick local dev (backend)
1. Create virtualenv and install deps:
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt

2. Set DATABASE_URL to a Postgres DB and run migrations:
   export DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/emaildb
   python init_db.py

3. Run backend:
   uvicorn api.main:app --reload --host 0.0.0.0 --port 8000

4. Run worker in another terminal:
   python run_worker.py

## Frontend (local)
cd frontend
npm install
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000 npm run dev

## Deploy
- Frontend: Vercel (connect frontend folder)
- Backend + Worker + DB: Render (import repo and render.yaml)

See full project files for more details.
