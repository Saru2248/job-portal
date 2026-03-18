from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import re
from typing import List

app = FastAPI(title="Job Tracker NLP Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class KeywordRequest(BaseModel):
    text: str

class KeywordResponse(BaseModel):
    keywords: List[str]

SKILL_PATTERNS = [
    r'\b(?:Python|Java|JavaScript|TypeScript|Go|Rust|C\+\+|C#|Ruby|PHP|Swift|Kotlin)\b',
    r'\b(?:React|Angular|Vue|Next\.js|Node\.js|Express|NestJS|Django|Flask|FastAPI|Spring|Laravel)\b',
    r'\b(?:AWS|Azure|GCP|Docker|Kubernetes|Jenkins|GitLab|GitHub Actions|Terraform|Ansible)\b',
    r'\b(?:PostgreSQL|MySQL|MongoDB|Redis|Elasticsearch|Cassandra|DynamoDB)\b',
    r'\b(?:REST|GraphQL|gRPC|WebSocket|Microservices|Serverless)\b',
    r'\b(?:Git|Agile|Scrum|CI/CD|TDD|DevOps|Machine Learning|AI|Data Science)\b',
    r'\b(?:HTML|CSS|Sass|Tailwind|Bootstrap|Material UI|Webpack|Vite)\b',
    r'\b(?:SQL|NoSQL|ORM|Prisma|TypeORM|Sequelize|Mongoose)\b',
]

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/keywords", response_model=KeywordResponse)
async def extract_keywords(request: KeywordRequest):
    if not request.text or len(request.text.strip()) == 0:
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    
    keywords = set()
    
    for pattern in SKILL_PATTERNS:
        matches = re.findall(pattern, request.text, re.IGNORECASE)
        keywords.update([match.strip() for match in matches])
    
    common_keywords = [
        'Bachelor', 'Master', 'PhD', 'Degree',
        'years of experience', 'experience',
        'team player', 'communication skills',
        'problem solving', 'analytical',
    ]
    
    for keyword in common_keywords:
        if keyword.lower() in request.text.lower():
            keywords.add(keyword)
    
    return KeywordResponse(keywords=sorted(list(keywords)))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
