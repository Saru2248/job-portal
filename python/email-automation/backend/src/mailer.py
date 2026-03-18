import email.utils
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import aiosmtplib
import os

class Mailer:
    def __init__(self, host: str, port: int, username: str | None, password: str | None, use_tls: bool = True):
        self.host = host
        self.port = port
        self.username = username
        self.password = password
        self.use_tls = use_tls

    async def send_html(self, from_name: str, from_email: str, to_email: str, subject: str, html: str):
        msg = MIMEMultipart("alternative")
        msg["From"] = email.utils.formataddr((from_name, from_email))
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(html, "html", "utf-8"))

        smtp = aiosmtplib.SMTP(hostname=self.host, port=self.port, use_tls=self.use_tls)
        try:
            await smtp.connect()
            if self.username and self.password:
                await smtp.login(self.username, self.password)
            response = await smtp.send_message(msg)
            await smtp.quit()
            return {"ok": True, "provider_msg_id": str(response)}
        except Exception as e:
            try:
                await smtp.quit()
            except:
                pass
            return {"ok": False, "error": str(e)}
