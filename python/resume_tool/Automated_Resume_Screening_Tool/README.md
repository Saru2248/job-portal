Automated Resume Screening Tool
=================================
This ready-to-run project contains:
- src/ingest.py
- src/extract.py
- src/features.py
- src/rank.py
- api/app.py (FastAPI)
- scripts/run_all.py (runs modules sequentially)
- db/schema.sql (DB schema)
- data/resume_1.txt (sample resume)
- requirements.txt

How to use (quick):
1. Create venv: python -m venv .venv
2. Activate venv and install dependencies:
   pip install -r requirements.txt
   python -m spacy download en_core_web_sm
3. Initialize DB:
   sqlite3 db/screening.db < db/schema.sql
4. Run modules (examples):
   python src/ingest.py data/resume_1.txt cand-1
   python src/extract.py cand-1
   python src/features.py job-1 cand-1
   python src/rank.py job-1
5. Start API:
   uvicorn api.app:app --reload --port 8000
Swagger UI: http://127.0.0.1:8000/docs
