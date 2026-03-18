from fastapi import APIRouter, Form
import uuid
from datetime import datetime
from utils.db import get_connection

router = APIRouter()

@router.post("/create")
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