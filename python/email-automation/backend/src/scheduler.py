import datetime as dt
import pytz
from dateutil.rrule import rrulestr
from databases import Database
import uuid
from .renderer import render_email

UTC = pytz.UTC

async def plan_next_fires(db: Database, now_utc: dt.datetime):
    rows = await db.fetch_all("SELECT id, contact_id, campaign_id, start_at_utc, rrule, last_fired_at_utc FROM reminders WHERE active = TRUE")
    for r in rows:
        start = r["start_at_utc"]
        last = r["last_fired_at_utc"]
        if start is None:
            continue
        rule = None
        if r["rrule"]:
            try:
                rule = rrulestr(r["rrule"], dtstart=start)
            except Exception:
                rule = None
        if rule:
            base = last or (start - dt.timedelta(seconds=1))
            nxt = rule.after(base, inc=True)
        else:
            nxt = start if (not last) and (start <= now_utc) else None
        if nxt and nxt <= now_utc + dt.timedelta(minutes=1):
            mid = str(uuid.uuid4())
            await db.execute("INSERT INTO messages(id, campaign_id, contact_id, scheduled_at_utc, status) VALUES (:id, :cid, :ct, :sch, :status)",
                             values={"id": mid, "cid": r["campaign_id"], "ct": r["contact_id"], "sch": nxt, "status": "scheduled"})
            await db.execute("UPDATE reminders SET last_fired_at_utc = :now WHERE id = :rid", values={"now": now_utc, "rid": r["id"]})

async def dispatch_due(db: Database, mailer, now_utc: dt.datetime):
    q = """    SELECT m.id, m.campaign_id, m.contact_id, t.subject, t.body_md, c.name as cname, c.email as cemail, camp.sender_name, camp.sender_email
    FROM messages m
    JOIN campaigns camp ON camp.id = m.campaign_id
    JOIN templates t     ON t.id = camp.template_id
    JOIN contacts c      ON c.id = m.contact_id
    WHERE m.status = 'scheduled' AND c.unsubscribed = false AND m.scheduled_at_utc <= :now
    """
    rows = await db.fetch_all(q, values={"now": now_utc})
    for r in rows:
        subject, html = render_email(r["subject"], r["body_md"], {"name": r["cname"]})
        res = await mailer.send_html(r["sender_name"], r["sender_email"], r["cemail"], subject, html)
        if res.get("ok"):
            await db.execute("UPDATE messages SET status=:status, sent_at_utc=:now, body_rendered_html=:html, provider_msg_id=:pid, subject=:subj WHERE id=:id",
                             values={"status":"sent", "now": now_utc, "html": html, "pid": res.get("provider_msg_id"), "subj": subject, "id": r["id"]})
        else:
            await db.execute("UPDATE messages SET status=:status, error=:err WHERE id=:id",
                             values={"status":"failed", "err": res.get("error", "unknown"), "id": r["id"]})
