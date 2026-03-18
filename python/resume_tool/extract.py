from rapidfuzz import fuzz

SKILLS=["python","pandas","numpy","sql","power bi","excel"]

def fuzzy_skills(text):
    toks=text.lower().split()
    hits=set()
    for t in toks:
        for s in SKILLS:
            if fuzz.ratio(t,s)>85:
                hits.add(s)
    return sorted(hits)

def total_years(text):
    import re
    m=re.search(r"(\d+(?:\.\d+)?)\s*(years|year|yrs|y)", text.lower())
    return float(m.group(1)) if m else 0.0

def parse_resume(raw):
    edu="B.Tech" if "b.tech" in raw.lower() or "btech" in raw.lower() else None
    return {
        "skills": fuzzy_skills(raw),
        "years_exp": total_years(raw),
        "education": edu
    }
