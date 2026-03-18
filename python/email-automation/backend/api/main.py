import os
import datetime as dt
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from src.db import database
from src.models import ContactCreate, TemplateCreate, CampaignCreate, ReminderCreate
from src.webhooks import router as webhook_router
import uuid

app = FastAPI(title="Email Automation Service (Prod)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await database.connect()

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

@app.get("/health")
async def health():
    return {"status": "ok", "time": dt.datetime.utcnow().isoformat()}

@app.post("/contacts")
async def create_contact(c: ContactCreate):
    query = "INSERT INTO contacts(id, name, email, timezone) VALUES(:id, :name, :email, :tz)"
    new_id = str(uuid.uuid4())
    try:
        await database.execute(query, values={"id": new_id, "name": c.name, "email": c.email, "tz": c.timezone})
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"id": new_id}

@app.post("/templates")
async def create_template(t: TemplateCreate):
    query = "INSERT INTO templates(id, name, subject, body_md) VALUES(:id, :name, :subject, :body_md)"
    new_id = str(uuid.uuid4())
    await database.execute(query, values={"id": new_id, "name": t.name, "subject": t.subject, "body_md": t.body_md})
    return {"id": new_id}

@app.post("/campaigns")
async def create_campaign(c: CampaignCreate):
    query = "INSERT INTO campaigns(id, name, template_id, sender_name, sender_email) VALUES(:id, :name, :template_id, :sender_name, :sender_email)"
    new_id = str(uuid.uuid4())
    await database.execute(query, values={"id": new_id, "name": c.name, "template_id": c.template_id, "sender_name": c.sender_name, "sender_email": c.sender_email})
    return {"id": new_id}

@app.post("/reminders")
async def create_reminder(r: ReminderCreate):
    new_id = str(uuid.uuid4())
    q = "INSERT INTO reminders(id, title, contact_id, campaign_id, start_at_utc, rrule, active) VALUES(:id, :title, :contact_id, :campaign_id, :start_at_utc, :rrule, true)"
    await database.execute(q, values={"id": new_id, "title": r.title, "contact_id": r.contact_id, "campaign_id": r.campaign_id, "start_at_utc": r.start_at_utc, "rrule": r.rrule})
    return {"id": new_id}

@app.get("/messages")
async def list_messages(limit: int = 50):
    q = """SELECT m.id, m.status, m.scheduled_at_utc, m.sent_at_utc, m.error, c.email as contact_email, camp.name as campaign_name
    FROM messages m
    LEFT JOIN contacts c ON c.id = m.contact_id
    LEFT JOIN campaigns camp ON camp.id = m.campaign_id
    ORDER BY m.scheduled_at_utc DESC
    LIMIT :limit
    """
    rows = await database.fetch_all(q, values={"limit": limit})
    return rows

app.include_router(webhook_router)
