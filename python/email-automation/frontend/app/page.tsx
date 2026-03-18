"use client";
import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

async function api(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "API error");
  }
  return res.json();
}

export default function Page() {
  const [status, setStatus] = useState("");
  const [messages, setMessages] = useState<any[]>([]);

  async function createDemo() {
    try {
      setStatus("Creating demo...");
      const contact = await api("/contacts", { method: "POST", body: JSON.stringify({ name: "Student A", email: "student@example.com", timezone: "Asia/Kolkata" })});
      const template = await api("/templates", { method: "POST", body: JSON.stringify({ name: "Class Reminder", subject: "Reminder: {{name}} - Join", body_md: "Hi {{name}},\n\nThis is a reminder." })});
      const campaign = await api("/campaigns", { method: "POST", body: JSON.stringify({ name: "Session", template_id: template.id, sender_name: "Coach", sender_email: "coach@example.com" })});
      const start = new Date(Date.now() + 2 * 60 * 1000).toISOString();
      await api("/reminders", { method: "POST", body: JSON.stringify({ title: "Demo", contact_id: contact.id, campaign_id: campaign.id, start_at_utc: start, rrule: null })});
      setStatus("Demo scheduled in ~2 minutes");
    } catch (e: any) {
      setStatus("Error: " + e.message);
    }
  }

  async function loadMessages() {
    try {
      const r = await api("/messages");
      setMessages(r);
    } catch (e: any) {
      setStatus("Error loading messages: " + e.message);
    }
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>Email Automation Dashboard</h1>
      <p>Create a demo reminder that fires in ~2 minutes (worker must be running).</p>
      <button onClick={createDemo}>Create Demo Reminder</button>
      <button onClick={loadMessages} style={{ marginLeft: 12 }}>Load Messages</button>
      <p>{status}</p>
      <div style={{ marginTop: 20 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th>ID</th><th>Status</th><th>Scheduled</th><th>Sent</th><th>Contact</th></tr></thead>
          <tbody>
            {messages.map((m: any) => (
              <tr key={m.id}>
                <td style={{ border: "1px solid #ddd", padding: 8 }}>{m.id}</td>
                <td style={{ border: "1px solid #ddd", padding: 8 }}>{m.status}</td>
                <td style={{ border: "1px solid #ddd", padding: 8 }}>{m.scheduled_at_utc}</td>
                <td style={{ border: "1px solid #ddd", padding: 8 }}>{m.sent_at_utc}</td>
                <td style={{ border: "1px solid #ddd", padding: 8 }}>{m.contact_email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
