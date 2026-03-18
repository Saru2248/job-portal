-- SQL Schema for Automated Resume Screening Tool --

CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    jd_text TEXT NOT NULL,
    must_have TEXT NOT NULL,
    nice_to_have TEXT,
    min_exp_years REAL NOT NULL,
    location TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS resumes (
    candidate_id TEXT NOT NULL,
    source TEXT NOT NULL,
    raw_text TEXT NOT NULL,
    parsed_json TEXT,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (candidate_id, source)
);