import yfinance as yf, pandas as pd, sqlite3, datetime as dt, os
DB = os.getenv("SMDA_DB","db/market.db")
def fetch_daily(ticker, start="2015-01-01", end=None):
    end = end or dt.date.today().isoformat()
    df = yf.download(ticker, start=start, end=end, auto_adjust=False, progress=False)
    if df.empty: return pd.DataFrame()
    df = df.rename(columns=str.lower).reset_index()
    df["date"] = pd.to_datetime(df["date"]).dt.date.astype(str)
    if "adj close" in df.columns: df.rename(columns={"adj close":"adj_close"}, inplace=True)
    elif "adj_close" not in df.columns: df["adj_close"] = df["close"]
    cols = ["date","open","high","low","close","adj_close","volume"]
    return df[cols]
def upsert_daily(db=DB, ticker="AAPL", start="2015-01-01", end=None):
    df = fetch_daily(ticker, start=start, end=end)
    if df.empty: return {"ok":False,"msg":"no data"}
    con = sqlite3.connect(db); cur = con.cursor()
    rows=[]
    for row in df.itertuples(index=False, name=None): rows.append((ticker, *row))
    cur.executemany("INSERT OR REPLACE INTO candles_daily (ticker,date,open,high,low,close,adj_close,volume) VALUES (?,?,?,?,?,?,?,?)", rows)
    con.commit(); con.close()
    return {"ok":True,"count":len(rows)}
