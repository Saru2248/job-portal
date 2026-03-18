def score(sim, hits, total, years, min_req, gap):
    import math
    return 0.55*sim + 0.35*(hits/max(1,total)) + 0.10*min(1.0, years/min_req) - gap
