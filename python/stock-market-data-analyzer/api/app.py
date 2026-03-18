from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import sqlite3, os
from src.ingest import upsert_daily
from src.indicators import compute_indicators
from src.backtest import run_sma_backtest, save_backtest
DB = os.getenv('SMDA_DB','db/market.db')
app = FastAPI(title='Stock Market Data Analyzer API')
def query_rows(sql, params=()):
    con = sqlite3.connect(DB); con.row_factory = sqlite3.Row
    rows = con.execute(sql, params).fetchall(); con.close(); return [dict(r) for r in rows]
@app.post('/refresh/{ticker}')
def refresh(ticker: str, start: Optional[str] = None, end: Optional[str] = None):
    res1 = upsert_daily(DB, ticker, start=start or '2015-01-01', end=end)
    res2 = compute_indicators(DB, ticker)
    return {'ok': True, 'ingest': res1, 'indicators': res2}
@app.get('/chart/{ticker}')
def chart(ticker: str, days: int = 252):
    rows = query_rows("""SELECT c.date, c.close, i.sma20, i.sma50, i.rsi14 FROM candles_daily c LEFT JOIN indicators_daily i ON i.ticker=c.ticker AND i.date=c.date WHERE c.ticker=? ORDER BY c.date DESC LIMIT ?""", [ticker, days])
    return list(reversed(rows))
class BacktestReq(BaseModel):
    ticker: str
    fee_bps: int = 5
    start: Optional[str] = None
    end: Optional[str] = None
@app.post('/backtest/sma')
def backtest(req: BacktestReq):
    stats = run_sma_backtest(os.getenv('SMDA_DB', DB), req.ticker, req.fee_bps, req.start, req.end)
    if not stats.get('ok', True):
        raise HTTPException(status_code=400, detail=stats.get('msg','error'))
    bid = save_backtest(os.getenv('SMDA_DB', DB), 'SMA20>50', req.dict(), req.ticker, stats)
    return {'id': bid, 'stats': stats}
@app.get('/alerts')
def list_alerts():
    return query_rows('SELECT * FROM alerts WHERE active=1')
