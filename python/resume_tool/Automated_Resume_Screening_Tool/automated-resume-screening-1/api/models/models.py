from pydantic import BaseModel
from typing import Optional, List

class Job(BaseModel):
    id: str
    title: str
    jd_text: str
    must_have: List[str]
    nice_to_have: Optional[List[str]] = []
    min_exp_years: float
    location: str

class Resume(BaseModel):
    candidate_id: str
    source: str
    raw_text: str
    parsed_json: dict
    updated_at: str