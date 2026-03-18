import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
export default function Home(){ const [ticker,setTicker]=useState('AAPL'); const [rows,setRows]=useState([]); const [bt,setBt]=useState(null); const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';
async function load(){ try{ const r=await fetch(`${API_BASE}/chart/${ticker}`); const data=await r.json(); setRows(data);}catch(e){console.error(e); setRows([])}}
async function runBt(){ try{ const r=await fetch(`${API_BASE}/backtest/sma`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ticker})}); const json=await r.json(); setBt(json.stats);}catch(e){console.error(e)}}
useEffect(()=>{load()},[ticker]);
return (<div style={{maxWidth:1000,margin:'20px auto',padding:20}}>
  <h1 style={{fontSize:22}}>Stock Market Data Analyzer</h1>
  <div style={{display:'flex',gap:8,marginTop:12}}><input value={ticker} onChange={e=>setTicker(e.target.value.toUpperCase())}/><button onClick={load}>Refresh</button><button onClick={runBt}>Backtest SMA</button></div>
  <div style={{border:'1px solid #ddd',padding:12,marginTop:12}}>
    <div style={{marginBottom:8}}>{ticker} — Close, SMA20, SMA50</div>
    <div style={{width:'100%',height:360}}>
      <ResponsiveContainer>
        <LineChart data={rows}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="date"/><YAxis/><Tooltip/><Line type="monotone" dataKey="close"/><Line type="monotone" dataKey="sma20"/><Line type="monotone" dataKey="sma50"/></LineChart>
      </ResponsiveContainer>
    </div>
  </div>
  {bt && <div style={{border:'1px solid #ddd',padding:12,marginTop:12}}><div style={{fontWeight:600}}>Backtest (SMA20>50)</div><div>PnL: {(bt.pnl*100).toFixed(2)}% • MaxDD: {(bt.max_dd*100).toFixed(2)}% • Sharpe: {bt.sharpe.toFixed(2)} • Trades: {bt.trades} • Win%: {(bt.win_rate*100).toFixed(1)}%</div></div>}
</div>) }
