import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Email Automation & Reminder System",
  description: "Dashboard for scheduling and tracking automated emails."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
