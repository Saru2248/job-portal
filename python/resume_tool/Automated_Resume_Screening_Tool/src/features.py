# features.py
# Usage: python src/features.py <job_id> <candidate_id>
import sys, os, sqlite3, json
from rapidfuzz import fuzz

try:
    from sentence_transformers import SentenceTransformer
    MODEL = SentenceTransformer('all-MiniLM-L6-v2')
except Exception as e:
    MODEL = None
    # On first run, the model will be downloaded; if not available, embedding set to None

def compute_rule_hits(job_must, candidate_skills):
    if not job_must:
        return 0, 0
    total = len(job_must)
    hits = sum(1 for s in job_must if any(fuzz.partial_ratio(s.lower(), cs.lower())>80 for cs in candidate_skills))
    return hits, total

def get_embedding(text):
    if MODEL is None:
        return None
    vec = MODEL.encode(text)
    return vec.tolist()

def jd_resume_features(db_path, job_id, candidate_id):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute('SELECT jd_text, must_have FROM jobs WHERE id=?', (job_id,))
    job = cur.fetchone()
    if not job:
        conn.close()
        raise ValueError('Job not found')
    jd_text, must_text = job
    try:
        job_must = json.loads(must_text) if must_text else []
    except:
        job_must = []
    cur.execute('SELECT parsed_json FROM resumes WHERE candidate_id=?', (candidate_id,))
    row = cur.fetchone()
    if not row:
        conn.close()
        raise ValueError('Candidate resume not found')
    parsed = json.loads(row[0] or '{}')
    candidate_skills = parsed.get('skills', [])
    years = parsed.get('years_exp', None)
    hits, total = compute_rule_hits(job_must, candidate_skills)
    embedding = get_embedding((jd_text or '') + ' ' + ' '.join(candidate_skills or []))
    # store features
    cur.execute('INSERT OR REPLACE INTO features(candidate_id, job_id, sim_embedding, rule_musthave_hits, rule_musthave_total, years_exp, gap_penalty) VALUES(?,?,?,?,?,?,?)',
                (candidate_id, job_id, json.dumps(embedding), hits, total, years or 0.0, 0.0))
    conn.commit()
    conn.close()
    return {'candidate_id': candidate_id, 'job_id': job_id, 'embedding_stored': embedding is not None, 'hits': hits, 'total': total, 'years': years}

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print('Usage: python src/features.py <job_id> <candidate_id>')
        sys.exit(1)
    job_id = sys.argv[1]
    candidate_id = sys.argv[2]
    db = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'db', 'screening.db')
    out = jd_resume_features(db, job_id, candidate_id)
    print('Features computed:', out)
