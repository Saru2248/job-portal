import os, asyncio, sqlalchemy
from pathlib import Path

MIGRATION_SQL = Path(__file__).parent / "migrations" / "0001_create_tables.sql"

async def apply_migrations(database_url: str):
    from sqlalchemy.ext.asyncio import create_async_engine

    engine = create_async_engine(database_url, future=True)

    async with engine.begin() as conn:
        sql_text = MIGRATION_SQL.read_text()

        # Split into individual SQL statements
        statements = [stmt.strip() for stmt in sql_text.split(";") if stmt.strip()]

        for stmt in statements:
            print(f"Executing SQL:\n{stmt}\n")
            await conn.execute(sqlalchemy.text(stmt))

    await engine.dispose()


if __name__ == "__main__":
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        raise SystemExit("DATABASE_URL not set")

    asyncio.run(apply_migrations(db_url))
    print("Migrations applied successfully!")
