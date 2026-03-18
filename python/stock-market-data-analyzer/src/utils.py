import sqlite3, os
DB = os.getenv('SMDA_DB','db/market.db')
def q(sql, params=()): con=sqlite3.connect(DB); con.row_factory=sqlite3.Row; rows=con.execute(sql, params).fetchall(); con.close(); return [dict(r) for r in rows]
def execute(sql, params=()): con=sqlite3.connect(DB); cur=con.cursor(); cur.execute(sql, params); con.commit(); con.close()
