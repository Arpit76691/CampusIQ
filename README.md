# CampusIQ — Competitive Coding & Skill Benchmarking Platform

CampusIQ is a distributed competitive programming, technical assessment, and skill benchmarking platform built for engineering departments and cohorts. It combines a Daylight/Dark **React 19 + Monaco Editor** coding workspace with an event-driven **Spring Boot 3 / Java 21** microservices backend powered by **PostgreSQL 16**, **Redis 7**, **Apache Kafka**, and **STOMP WebSockets**.

---

## Architecture Overview

```mermaid
flowchart LR
    Browser["React 19 + Monaco IDE + SockJS/STOMP"] -->|HTTP & WebSocket :80| Nginx["Nginx Reverse Proxy"]
    Nginx -->|/api/** & /ws/**| Gateway["API Gateway :8080\nJWT Filter · CORS · Health"]
    Gateway --> Auth["Auth Service :8081\nPostgreSQL (campusiq_auth)"]
    Gateway --> Contest["Contest Service :8082\nPostgreSQL (campusiq_contest)"]
    Gateway --> Submission["Submission Service :8083\nPostgreSQL (campusiq_submission)"]
    Gateway --> Evaluation["Evaluation Service :8084\nJava · Python · C++ · Node.js"]
    Gateway --> Leaderboard["Leaderboard Service :8085\nRedis ZSet · STOMP /topic/*"]
    Gateway --> Analytics["Analytics Service :8086\nPostgreSQL (campusiq_analytics)"]
    Gateway --> Notification["Notification Service :8087\nPostgreSQL (campusiq_notification)"]
    Submission -->|submission.created| Kafka["Apache Kafka :9092"]
    Kafka -->|submission.created| Evaluation
    Evaluation -->|evaluation.completed| Kafka
    Kafka -->|evaluation.completed| Leaderboard
    Kafka -->|evaluation.completed| Analytics
    Kafka -->|leaderboard.updated / contest.*| Notification
```

---

## Key Features

- **Multi-Language Code Execution Engine**: Interactive (`POST /api/evaluations/run`) and asynchronous Kafka-evaluated (`POST /api/submissions`) compilation and execution across **Java 21**, **Python 3.12**, **C++ 20 (g++)**, and **JavaScript (Node.js)** inside `evaluation-service`.
- **Real-Time Live Telemetry**: Bidirectional STOMP/SockJS WebSockets (`/ws`) push live standings (`/topic/leaderboard/{contestId}`) and submission/contest events (`/topic/events`) directly to open dashboards and standings drawers.
- **Role-Based Workspaces**: Dedicated workflows for **Students** (contest timer, `Q1`/`Q2`/`Q3` workspace, custom test cases, skill radar), **Faculty** (contest & problem authoring, cohort audit feed), and **Administrators** (account role directory, 11-node cluster health probes).
- **Daylight Studio + Neutral Dark Mode UI**: Designed with a three-layer token system ([design-tokens.json](frontend/src/styles/design-tokens.json) → [tokens.css](frontend/src/styles/tokens.css)) featuring `Plus Jakarta Sans` + `JetBrains Mono` typography and full WCAG AA contrast in both themes.

---

## Quick Start (Full 13-Container Stack)

```bash
cd backend
docker compose up -d --build
```

Open **`http://localhost/login`** in your browser.

### Demo Accounts (also available in the `/login` disclosure panel)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@campusiq.com` | `admin123` |
| Faculty | `tester@campusiq.com` | `password123` |
| Student | `arpit@campusiq.com` | `password123` |
| Student | `priya@campusiq.com` | `password123` |

---

## Documentation & Paperwork

- [Academic Project Report](docs/PROJECT_REPORT.md)
- [Viva & Technical Interview Q&A](docs/VIVA_AND_PRESENTATION_QA.md)
- [Cloud & Free Hosting Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Brand & Design System Guidelines](docs/brand-guidelines.md)
