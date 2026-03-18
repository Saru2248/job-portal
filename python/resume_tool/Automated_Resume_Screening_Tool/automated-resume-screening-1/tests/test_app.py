from fastapi.testclient import TestClient
from api.app import app

client = TestClient(app)

def test_home():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {
        "message": "✅ Automated Resume Screening API is running. Visit /docs to explore the API.",
        "status": "online",
        "routes": ["/health", "/job/create", "/resume/upload", "/rank/{job_id}", "/docs"]
    }

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["ok"] is True

def test_create_job():
    response = client.post("/job/create", data={
        "title": "Software Engineer",
        "jd_text": "Job description here.",
        "must_have": "Python, FastAPI",
        "nice_to_have": "Docker",
        "min_exp_years": 2,
        "location": "Remote"
    })
    assert response.status_code == 200
    assert "job_id" in response.json()

def test_upload_resume():
    with open("tests/test_resume.txt", "w") as f:
        f.write("This is a test resume.")

    with open("tests/test_resume.txt", "rb") as f:
        response = client.post("/resume/upload", data={
            "candidate_id": "candidate-123",
            "file": ("test_resume.txt", f, "text/plain")
        })
    
    assert response.status_code == 200
    assert "message" in response.json()

def test_rank_candidates():
    response = client.post("/rank/job-123")
    assert response.status_code == 200
    assert "rankings" in response.json()