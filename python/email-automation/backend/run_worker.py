import asyncio
import os
import datetime as dt
from src.db import database
from src.mailer import Mailer
from src.scheduler import plan_next_fires, dispatch_due

async def main_loop():
    await database.connect()

    mailer = Mailer(
        host=os.getenv("SMTP_HOST", "smtp.gmail.com"),
        port=int(os.getenv("SMTP_PORT", "465")),
        username=os.getenv("SMTP_USER"),
        password=os.getenv("SMTP_PASS"),
        use_tls=os.getenv("SMTP_USE_TLS", "true").lower() == "true",
    )

    try:
        while True:
            now = dt.datetime.utcnow()
            await plan_next_fires(database, now)
            await dispatch_due(database, mailer, now)
            await asyncio.sleep(int(os.getenv("WORKER_SLEEP", "15")))
    finally:
        await database.disconnect()

if __name__ == "__main__":
    asyncio.run(main_loop())
