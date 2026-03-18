from sentence_transformers import SentenceTransformer, util

mdl=SentenceTransformer("all-MiniLM-L6-v2")

def compute_similarity(a,b):
    emb1=mdl.encode(a)
    emb2=mdl.encode(b)
    return float(util.cos_sim(emb1,emb2)[0][0])
