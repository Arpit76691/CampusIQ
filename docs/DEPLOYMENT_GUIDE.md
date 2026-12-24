# CampusIQ — Free Hosting & Cloud Deployment Guide

Because CampusIQ runs **13 containers** (PostgreSQL 16, Redis 7, Zookeeper, Apache Kafka, 8 Spring Boot 3 Java microservices with Java/Python/C++/Node compilers, and Nginx frontend), choose the hosting model that fits your goal:

---

## Option 1 — Instant Free Public URL with Full Databases (Live Right Now via Cloudflare Quick Tunnel)

Exposes your full local 13-container Docker stack (including persistent PostgreSQL volumes, Redis, Kafka, WebSockets, and multi-language code runner) over a public `https://*.trycloudflare.com` HTTPS URL with zero external account required.

```powershell
# 1. Start the full 13-container stack
cd d:\campus\backend
docker compose up -d

# 2. Launch Cloudflare Tunnel pointing to Nginx (:80)
d:\campus\tools\cloudflared.exe tunnel --url http://localhost:80
```

> Keep Docker Desktop and `cloudflared.exe` running while sharing the generated `https://...trycloudflare.com` URL for demos or grading.

---

## Option 2 — Permanent 24/7 Free Cloud Hosting (Full 13-Container Stack on Oracle Cloud Always Free VM)

Oracle Cloud Infrastructure (OCI) offers an **Always Free Ampere ARM VM** (up to 4 OCPUs, 24 GB RAM, 200 GB storage), which easily runs the entire `docker compose` stack, persistent PostgreSQL/Redis volumes, and compilers 24/7 for `$0/month`:

1. Create an Ubuntu 22.04/24.04 Always Free VM on Oracle Cloud and open ingress ports `80` and `443`.
2. Install Docker & Docker Compose plugin on the VM:
   ```bash
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker $USER
   ```
3. Clone and boot CampusIQ:
   ```bash
   git clone https://github.com/Arpit76691/CampusIQ.git
   cd CampusIQ/backend
   docker compose up -d --build
   ```
4. Optionally point a free subdomain (or Cloudflare proxy / Caddy TLS) to the VM's public IP.

---

## Option 3 — Managed Free PaaS Split (Vercel / Netlify Frontend + Cloud Backend & DBs)

If you want to host the React frontend on **Vercel** or **Netlify**:

1. **Managed Free Databases**:
   - **PostgreSQL**: [Neon](https://neon.tech) or [Supabase](https://supabase.com) (create databases `campusiq_auth`, `campusiq_contest`, `campusiq_submission`, `campusiq_analytics`, `campusiq_notification` and run `backend/init-db.sql`).
   - **Redis**: [Upstash Redis](https://upstash.com) (configure `SPRING_DATA_REDIS_HOST` / `PORT` / `PASSWORD`).
   - **Kafka**: [Upstash Kafka](https://upstash.com) or [Confluent Cloud](https://confluent.cloud) free tier (`SPRING_KAFKA_BOOTSTRAP_SERVERS`).
2. **Backend Docker Services**:
   - Deploy `backend/` containers via [backend/render.yaml](backend/render.yaml) on Render (or Railway/Koyeb), supplying the managed DB/Redis/Kafka env vars (`DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`, `JWT_SECRET`).
   - *Note*: Free-tier PaaS services sleep after 15 minutes of inactivity and impose 512 MB RAM limits per service; consolidating services or using Option 2 (Always Free VM) avoids cold-start sleeps and memory caps.
3. **Frontend (`frontend/`)**:
   - Replace `REPLACE_WITH_YOUR_BACKEND_GATEWAY_URL` inside [frontend/vercel.json](frontend/vercel.json) or [frontend/netlify.toml](frontend/netlify.toml) with your deployed API Gateway HTTPS URL.
   - Connect `https://github.com/Arpit76691/CampusIQ` in Vercel/Netlify with root directory `frontend`.
