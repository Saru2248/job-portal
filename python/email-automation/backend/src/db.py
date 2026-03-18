from databases import Database
import os

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://postgres:password@localhost:5432/emaildb")

if DATABASE_URL.startswith("postgresql+asyncpg://"):
    databases_url = DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")
else:
    databases_url = DATABASE_URL

database = Database(databases_url)
