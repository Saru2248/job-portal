# ingest.py
# Usage: python src/ingest.py <path_to_resume> <candidate_id>
import sys, os, sqlite3, json, datetime

def read_text(path):
    # simple txt reader; extend for pdf/docx
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        return f.read()

def save_resume(db_path, candidate_id, raw_text, parsed_json=None, source='file'):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    now = datetime.datetime.utcnow().isoformat()
    parsed_json_text = json.dumps(parsed_json or {})
    cur.execute("""INSERT OR REPLACE INTO resumes(candidate_id, source, raw_text, parsed_json, updated_at)
                   VALUES(?,?,?,?,?)""", (candidate_id, source, raw_text, parsed_json_text, now))
    conn.commit()
    conn.close()

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print('Usage: python src/ingest.py <resume_path> <candidate_id>')
        sys.exit(1)
    resume_path = sys.argv[1]
    candidate_id = sys.argv[2]
    db = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'db', 'screening.db')
    raw = read_text(resume_path)
    # Minimal parsed placeholder; real parsing done in extract.py
    parsed = {}
    save_resume(db, candidate_id, raw, parsed)
    print(f"Saved resume for {candidate_id} into {db}")
