import sqlite3, datetime as dt, os
DB = os.getenv('SMDA_DB','db/market.db')
def fire_alert(text):
    print('ALERT:', text)
def evaluate_once(db=DB):
    con = sqlite3.connect(db); cur = con.cursor()
    rows = cur.execute("SELECT id,ticker,rule,threshold,last_fired FROM alerts WHERE active=1").fetchall()
    for (aid,ticker,rule,thr,last) in rows:
        r = cur.execute("""SELECT i.rsi14, i.bb_lower, c.close, c.date FROM indicators_daily i JOIN candles_daily c ON c.ticker=i.ticker AND c.date=i.date WHERE i.ticker=? ORDER BY c.date DESC LIMIT 1""", (ticker,)).fetchone()
        if not r: continue
        rsi, bb_lower, close, date = r; ok=False
        if rule == 'RSI_LT' and rsi is not None: ok = rsi < thr
        if rule == 'CLOSE_LT_BBLOWER' and bb_lower is not None: ok = close < bb_lower
        if ok:
            fire_alert(f"{ticker} {rule} triggered at {date}: close={close:.2f}, rsi={rsi:.1f}")
            cur.execute("UPDATE alerts SET last_fired=? WHERE id=?", (dt.datetime.utcnow().isoformat(), aid))
    con.commit(); con.close()
if __name__ == '__main__':
    evaluate_once()
