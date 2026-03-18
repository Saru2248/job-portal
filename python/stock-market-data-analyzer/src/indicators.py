import pandas as pd, sqlite3, os
from ta.trend import SMAIndicator, MACD
from ta.momentum import RSIIndicator
from ta.volatility import BollingerBands
DB = os.getenv("SMDA_DB","db/market.db")
def compute_indicators(db=DB, ticker="AAPL"):
    con = sqlite3.connect(db)
    df = pd.read_sql_query("SELECT date, close FROM candles_daily WHERE ticker=? ORDER BY date", con, params=[ticker])
    con.close()
    if df.empty: return {"ok":False,"msg":"no candles"}
    s = df["close"]
    sma20 = SMAIndicator(s, window=20).sma_indicator()
    sma50 = SMAIndicator(s, window=50).sma_indicator()
    rsi14 = RSIIndicator(s, window=14).rsi()
    macd_obj = MACD(s); macd = macd_obj.macd(); macd_sig = macd_obj.macd_signal(); macd_hist = macd_obj.macd_diff()
    bb = BollingerBands(s, window=20, window_dev=2)
    out = pd.DataFrame({"date":df["date"], "sma20":sma20, "sma50":sma50, "rsi14":rsi14, "macd":macd, "macd_signal":macd_sig, "macd_hist":macd_hist, "bb_upper":bb.bollinger_hband(), "bb_mid":bb.bollinger_mavg(), "bb_lower":bb.bollinger_lband()})
    out = out.dropna().reset_index(drop=True)
    con = sqlite3.connect(db); cur = con.cursor(); rows=[]
    for r in out.itertuples(index=False, name=None): rows.append((ticker, *r))
    cur.executemany("INSERT OR REPLACE INTO indicators_daily (ticker,date,sma20,sma50,rsi14,macd,macd_signal,macd_hist,bb_upper,bb_mid,bb_lower) VALUES (?,?,?,?,?,?,?,?,?,?,?)", rows)
    con.commit(); con.close()
    return {"ok":True,"count":len(rows)}
