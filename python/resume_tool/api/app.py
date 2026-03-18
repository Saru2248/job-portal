from fastapi import FastAPI, UploadFile, File, Form
import uuid
from ingest import read_text
from extract import parse_resume
from features import compute_similarity
from rank import score

app = FastAPI()

JOBS = {}
CANDIDATES = {}
RANKINGS = {}

# ----------------------------
# Create Job
# ----------------------------
@app.post("/job/create")
async def create_job(title: str, jd_text: str, must_have: list[str], min_exp_years: float):
    job_id = str(uuid.uuid4())
    JOBS[job_id] = {
        "title": title,
        "jd": jd_text,
        "must": must_have,
        "min_exp": min_exp_years
    }
    return {"job_id": job_id}


# ----------------------------
# Upload Resume
# ----------------------------
@app.post("/resume/upload")
async def upload(candidate_id: str = Form(...), file: UploadFile = File(...)):
    file_bytes = await file.read()               # <-- file bytes
    raw = read_text(file_bytes, file.filename)   # <-- proper docx/pdf reader
    parsed = parse_resume(raw)

    CANDIDATES[candidate_id] = {
        "raw": raw,
        "parsed": parsed
    }

    return {"ok": True, "skills": parsed["skills"]}


# ----------------------------
# Rank Candidates
# ----------------------------
@app.post("/rank/{job_id}")
async def rank(job_id: str):
    job = JOBS[job_id]
    results = []

    for cid, data in CANDIDATES.items():
        sim = compute_similarity(job["jd"], data["raw"])

        must = job["must"]
        skills = set(data["parsed"]["skills"])
        hits = sum(1 for m in must if m in skills)
        gap = 0.1 * (len(must) - hits)

        sc = score(
            sim,
            hits,
            len(must),
            data["parsed"]["years_exp"],
            job["min_exp"],
            gap
        )

        results.append({"candidate_id": cid, "score": sc})

    results = sorted(results, key=lambda x: x["score"], reverse=True)
    RANKINGS[job_id] = results
    return results
