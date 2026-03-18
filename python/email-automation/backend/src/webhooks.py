import base64
from fastapi import APIRouter, Response
from src.db import database

router = APIRouter()

PIXEL = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGP4BwQACfsD/UE8oRUAAAAASUVORK5CYII=")

@router.get("/t/o/{message_id}.png")
async def opened(message_id: str):
    await database.execute("UPDATE messages SET status='opened' WHERE id = :id AND status = 'sent'", values={"id": message_id})
    return Response(content=PIXEL, media_type="image/png")

@router.get("/t/c/{message_id}")
async def clicked(message_id: str, url: str):
    await database.execute("UPDATE messages SET status='clicked' WHERE id = :id AND status IN ('sent','opened')", values={"id": message_id})
    return Response(status_code=302, headers={"Location": url})
