# ==============================================================
# Automated Resume Screening Tool - FastAPI Backend
# ==============================================================

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.responses import JSONResponse
import os
import sqlite3
import json
import uuid
from datetime import datetime

# --------------------------------------------------------------
# FastAPI App Initialization
# --------------------------------------------------------------
app = FastAPI(title="Automated Resume Screening Tool", version="1.0")

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "db", "screening.db")

# --------------------------------------------------------------
# Utility Function - Database Connection
# --------------------------------------------------------------
def get_connection():
    return sqlite3.connect(DB_PATH)

# --------------------------------------------------------------
# Root Route (Welcome Message)
# --------------------------------------------------------------
@app.get("/")
def home():
    return {
        "message": "✅ Automated Resume Screening API is running. Visit /docs to explore the API.",
        "status": "online",
        "routes": ["/health", "/job/create", "/resume/upload", "/rank/{job_id}", "/docs"]
    }

# --------------------------------------------------------------
# Health Check Endpoint
# --------------------------------------------------------------
@app.get("/health")
def health_check():
    return {"ok": True, "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")}

# --------------------------------------------------------------
# Endpoint: Create Job
# --------------------------------------------------------------
@app.post("/job/create")
def create_job(
    title: str = Form(...),
    jd_text: str = Form(...),
    must_have: str = Form(...),
    nice_to_have: str = Form(""),
    min_exp_years: float = Form(0.0),
    location: str = Form("Remote")
):
    job_id = f"job-{uuid.uuid4().hex[:6]}"
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """INSERT INTO jobs(id, title, jd_text, must_have, nice_to_have, min_exp_years, location)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (job_id, title, jd_text, must_have, nice_to_have, min_exp_years, location)
    )
    conn.commit()
    conn.close()
    return {"message": "Job created successfully ✅", "job_id": job_id}

# --------------------------------------------------------------
# Endpoint: Upload Resume
# --------------------------------------------------------------
@app.post("/resume/upload")
async def upload_resume(candidate_id: str = Form(...), file: UploadFile = File(...)):
    try:
        data = await file.read()
        text = data.decode("utf-8", errors="ignore")

        conn = get_connection()
        cur = conn.cursor()

        cur.execute(
            """INSERT OR REPLACE INTO resumes(candidate_id, source, raw_text, parsed_json, updated_at)
               VALUES (?, ?, ?, ?, ?)""",
            (candidate_id, file.filename, text, json.dumps({}), datetime.now().isoformat())
        )

        conn.commit()
        conn.close()

        return {"ok": True, "message": f"Resume '{file.filename}' uploaded successfully."}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

# --------------------------------------------------------------
# Endpoint: Rank Candidates (Dummy Implementation)
# --------------------------------------------------------------
@app.post("/rank/{job_id}")
def rank_candidates(job_id: str):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT candidate_id FROM resumes")
    candidates = [r[0] for r in cur.fetchall()]
    conn.close()

    # Temporary: Assign random scores
    import random
    rankings = [{"candidate_id": c, "score": round(random.uniform(0.7, 0.95), 2)} for c in candidates]

    return {"job_id": job_id, "rankings": rankings}

# --------------------------------------------------------------
# Run Command:
# uvicorn api.app:app --reload --port 8000
# --------------------------------------------------------------
