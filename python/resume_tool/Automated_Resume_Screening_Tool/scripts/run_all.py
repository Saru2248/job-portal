# run_all.py
# Quick runner: ingest sample resume, parse, compute features, rank, but DOES NOT start the API.
import os, subprocess, sys, sqlite3, json

ROOT = os.path.dirname(os.path.dirname(__file__))
DB = os.path.join(ROOT, 'db', 'screening.db')
SAMPLE = os.path.join(ROOT, 'data', 'resume_1.txt')

# Ensure DB exists
if not os.path.exists(DB):
    print('DB not found. Creating schema...')
    os.system(f"sqlite3 {DB} < {os.path.join(ROOT,'db','schema.sql')}")
else:
    print('Using DB at', DB)

cid = 'cand-1'
job_id = 'job-1'

# Seed a job if not exists
conn = sqlite3.connect(DB)
cur = conn.cursor()
cur.execute('SELECT id FROM jobs WHERE id=?', (job_id,))
if not cur.fetchone():
    cur.execute(
        'INSERT INTO jobs(id,title,jd_text,must_have,min_exp_years) VALUES(?,?,?,?,?)',
        (job_id, 'Data Analyst', 'SQL, Excel, Power BI; 2+ years',
         json.dumps(['sql', 'excel', 'power bi']), 2.0)
    )

    conn.commit()
    print('Seeded job', job_id)
conn.close()

# Ingest
print('-> Ingesting resume')
subprocess.check_call([sys.executable, os.path.join(ROOT,'src','ingest.py'), SAMPLE, cid])

# Extract
print('-> Extracting parsed fields')
subprocess.check_call([sys.executable, os.path.join(ROOT,'src','extract.py'), cid])

# Features
print('-> Computing features')
subprocess.check_call([sys.executable, os.path.join(ROOT,'src','features.py'), job_id, cid])

# Rank
print('-> Ranking')
subprocess.check_call([sys.executable, os.path.join(ROOT,'src','rank.py'), job_id])

print('Done. Check db/screening.db for results.')
