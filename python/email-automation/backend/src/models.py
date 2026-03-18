from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    timezone: Optional[str] = "Asia/Kolkata"

class TemplateCreate(BaseModel):
    name: str
    subject: str
    body_md: str

class CampaignCreate(BaseModel):
    name: str
    template_id: str
    sender_name: str
    sender_email: EmailStr

class ReminderCreate(BaseModel):
    title: str
    contact_id: str
    campaign_id: str
    start_at_utc: datetime
    rrule: Optional[str] = None
