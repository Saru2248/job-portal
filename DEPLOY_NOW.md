# 🚀 Deployment Guide: Job Tracker Pro

Your application is ready for the world! Here is the step-by-step guide to deploying it.

## 🏗️ Architecture Overview
*   **Frontend**: Next.js (Deploys best on **Vercel**)
*   **Backend**: NestJS (Deploys well on **Render**, **Railway**, or **Heroku**)
*   **Database**: PostgreSQL (Available on **Neon**, **Render**, or **Supabase**)
*   **Storage**: currently Local (Needs Persistent Disk or S3 for Production)

---

## Option 1: The "Easiest" Cloud Path (Recommended)

### 1. Database (Neon or Supabase)
1.  Go to [Neon.tech](https://neon.tech) or [Supabase.com](https://supabase.com).
2.  Create a **New Project**.
3.  Copy the **Postgres Connection String** (e.g., `postgresql://user:pass@host/db...`).

### 2. Backend (Render.com)
1.  Push your code to **GitHub**.
2.  Go to [Render.com](https://render.com) and create a **New Web Service**.
3.  Connect your GitHub repo.
4.  **Settings**:
    *   **Root Directory**: `apps/api`
    *   **Build Command**: `npm install && npx prisma generate && npm run build`
    *   **Start Command**: `npm run start:prod`
5.  **Environment Variables**:
    *   `DATABASE_URL`: (Paste from Step 1)
    *   `JWT_SECRET`: (Generate a random string)
    *   `PORT`: `10000` (Render default)
    *   `USE_LOCAL_STORAGE`: `true`
    *   **Important**: For file uploads to persist on Render free tier, you lose them on restart. For production, you should eventually use AWS S3 or MinIO.
6.  Click **Deploy**. Copy your Backend URL (e.g., `https://job-tracker-api.onrender.com`).

### 3. Frontend (Vercel)
1.  Go to [Vercel.com](https://vercel.com) and click **Add New Project**.
2.  Import your GitHub repo.
3.  **Settings**:
    *   **Root Directory**: `apps/web`
    *   **Framework**: Next.js
4.  **Environment Variables**:
    *   `NEXT_PUBLIC_API_URL`: (Paste your Render Backend URL from Step 2)
5.  Click **Deploy**.

---

## Option 2: Docker (Best for Reliability)

Since you have a `Dockerfile`, you can deploy the entire stack using Docker Compose on a single VPS (like DigitalOcean Droplet - $5/mo).

1.  **Get a VPS** (Ubuntu 22.04).
2.  **Install Docker**:
    ```bash
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    ```
3.  **Clone Your Repo**:
    ```bash
    git clone https://github.com/your-username/job-tracker.git
    cd job-tracker
    ```
4.  **Update `.env`**:
    *   Set `DATABASE_URL` to point to the docker container alias or external DB.
5.  **Run**:
    ```bash
    docker compose up -d --build
    ```
6.  Your app will be live at `http://your-vps-ip:3000`!

---

## ⚠️ Important Note on File Uploads
Currently, we modified the system to use **Local Storage** (`/uploads` folder) to fix your local error.
*   **On Vercel/Serverless**: This folder is deleted after every request. Uploads will **FAIL**.
*   **On Render/Railway (Free)**: This folder is deleted on every deploy/restart.
*   **On VPS/Docker (Option 2)**: This folder PERSEVERES if you map a volume. **(Recommended)**

**✅ For a serious deployment, I recommend Option 2 (Docker on VPS) so your files stay safe without paying for S3.**

---

## 🏃‍♂️ Quick Check Before Deploying
Run this locally to verify your production build works:

```bash
# Build Backend
cd apps/api
npm run build

# Build Frontend
cd ../../apps/web
npm run build
```

If these pass, you are ready to ship! 🚀
