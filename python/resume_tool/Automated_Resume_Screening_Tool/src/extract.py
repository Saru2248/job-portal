# extract.py
# Usage: python src/extract.py <candidate_id>
import sys, os, sqlite3, json, re
import spacy

nlp = spacy.load('en_core_web_sm')

COMMON_SKILLS = ['python','sql','excel','power bi','pandas','java','c++','aws','docker','kubernetes']

def parse_resume_text(text):
    text_lower = text.lower()
    skills = [s for s in COMMON_SKILLS if s in text_lower]
    # years extraction (simple)
    years = None
    m = re.search(r'(\d+)\s*(?:\+)?\s*years?', text_lower)
    if m:
        years = float(m.group(1))
    # basic name extraction using NER PERSON
    doc = nlp(text[:4000])
    name = None
    for ent in doc.ents:
        if ent.label_ == 'PERSON':
            name = ent.text
            break
    return {'name': name, 'skills': skills, 'years_exp': years}

def update_parsed(db_path, candidate_id, parsed):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute('SELECT raw_text FROM resumes WHERE candidate_id=?', (candidate_id,))
    row = cur.fetchone()
    if not row:
        print('No resume found for', candidate_id)
        conn.close()
        return
    raw = row[0]
    cur.execute('UPDATE resumes SET parsed_json=? WHERE candidate_id=?', (json.dumps(parsed), candidate_id))
    conn.commit()
    conn.close()
    print('Updated parsed for', candidate_id)

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print('Usage: python src/extract.py <candidate_id>')
        sys.exit(1)
    cid = sys.argv[1]
    db = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'db', 'screening.db')
    conn = sqlite3.connect(db)
    cur = conn.cursor()
    cur.execute('SELECT raw_text FROM resumes WHERE candidate_id=?', (cid,))
    row = cur.fetchone()
    conn.close()
    if not row:
        print('Resume not found for', cid)
        sys.exit(1)
    raw_text = row[0]
    parsed = parse_resume_text(raw_text)
    update_parsed(db, cid, parsed)
    print('Parsed:', parsed)
