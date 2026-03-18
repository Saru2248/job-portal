from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import JSONResponse
import os
import json
from datetime import datetime
from ..utils.db import get_connection

router = APIRouter()

@router.post("/upload")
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

@router.get("/{candidate_id}")
def get_resume(candidate_id: str):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT source, raw_text, parsed_json FROM resumes WHERE candidate_id = ?", (candidate_id,))
    resume = cur.fetchone()
    conn.close()

    if resume:
        return {
            "candidate_id": candidate_id,
            "source": resume[0],
            "raw_text": resume[1],
            "parsed_json": json.loads(resume[2])
        }
    else:
        return JSONResponse(status_code=404, content={"error": "Resume not found."})