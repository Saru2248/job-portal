# rank.py
# Usage: python src/rank.py <job_id>
import sys, os, sqlite3, json, datetime
from math import isfinite

def compute_score(feature_row):
    # simple scoring: fraction of must-have hits + normalized years
    hits = feature_row.get('rule_musthave_hits', 0)
    total = feature_row.get('rule_musthave_total', 1)
    years = feature_row.get('years_exp') or 0.0
    score = (hits / total) * 0.7 + (min(years,5)/5.0)*0.3
    return float(score)

def rank_job(db_path, job_id):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    # ensure features exist for candidates
    cur.execute('SELECT candidate_id, sim_embedding, rule_musthave_hits, rule_musthave_total, years_exp FROM features WHERE job_id=?', (job_id,))
    rows = cur.fetchall()
    results = []
    for r in rows:
        candidate_id, emb, hits, total, years = r
        fr = {'candidate_id': candidate_id, 'rule_musthave_hits': hits or 0, 'rule_musthave_total': total or 1, 'years_exp': years or 0.0}
        score = compute_score(fr)
        reasons = json.dumps({'hits': hits, 'total': total, 'years': years})
        now = datetime.datetime.utcnow().isoformat()
        cur.execute('INSERT OR REPLACE INTO rankings(job_id, candidate_id, score, reasons, created_at) VALUES(?,?,?,?,?)',
                    (job_id, candidate_id, score, reasons, now))
        results.append({'candidate_id': candidate_id, 'score': score})
    conn.commit()
    conn.close()
    # sort descending
    results.sort(key=lambda x: x['score'], reverse=True)
    return results

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print('Usage: python src/rank.py <job_id>')
        sys.exit(1)
    job_id = sys.argv[1]
    db = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'db', 'screening.db')
    res = rank_job(db, job_id)
    print('Ranking results for', job_id)
    print(res)
