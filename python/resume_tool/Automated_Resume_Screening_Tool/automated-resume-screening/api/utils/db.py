from sqlite3 import connect
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "db", "screening.db")

def get_connection():
    return connect(DB_PATH)