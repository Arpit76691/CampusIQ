# CampusIQ — Academic & Technical Project Report

**Course / Department:** Computer Science & Engineering  
**Project Title:** CampusIQ: A Distributed Competitive Coding, Automated Judging & Real-Time Skill Benchmarking Platform  
**Author:** Arpit Verma  
**Repository:** https://github.com/Arpit76691/CampusIQ  
**Revision Date:** December 24, 2026  

---

## 1. Abstract

CampusIQ is a distributed competitive programming and academic assessment platform engineered to host timed departmental coding rounds, execute multi-language student solutions safely, and stream live leaderboard rankings without single-server bottlenecks. Instead of a tightly coupled monolith, the platform is decomposed into **eight Java 21 / Spring Boot microservices** orchestrated behind a **Spring Cloud API Gateway**, backed by **PostgreSQL 16** (per-service persistent schemas), **Redis 7** (sub-millisecond sorted-set rankings), **Apache Kafka** (asynchronous submission and evaluation pipelines), and a **React 19 + Microsoft Monaco Editor** client served via Nginx.

---

## 2. System Architecture & Data Flow

```mermaid
flowchart TD
    Client["Client Browser\nReact 19 SPA + Monaco IDE + SockJS/STOMP"] -->|HTTPS / REST / WS| Proxy["Nginx Frontend Container (:80)"]
    Proxy -->|/api/** & /ws/**| Gateway["API Gateway (:8080)\nJWT Validation · CORS Authority · Route Validator"]

    Gateway -->|/api/auth/**| Auth["Auth Service (:8081)\nPostgreSQL: campusiq_auth"]
    Gateway -->|/api/contests/**| Contest["Contest Service (:8082)\nPostgreSQL: campusiq_contest"]
    Gateway -->|/api/submissions/**| Submission["Submission Service (:8083)\nPostgreSQL: campusiq_submission"]
    Gateway -->|/api/evaluations/**| Evaluation["Evaluation Service (:8084)\nPostgreSQL + Multi-Lang Runner"]
    Gateway -->|/api/leaderboard/** & /ws/**| Leaderboard["Leaderboard Service (:8085)\nRedis ZSet + STOMP Broker"]
    Gateway -->|/api/analytics/**| Analytics["Analytics Service (:8086)\nPostgreSQL: campusiq_analytics"]
    Gateway -->|/api/notifications/**| Notification["Notification Service (:8087)\nPostgreSQL: campusiq_notification"]

    Submission -->|submission.created| Kafka["Apache Kafka (:9092)"]
    Kafka -->|submission.created| Evaluation
    Evaluation -->|evaluation.completed| Kafka
    Kafka -->|evaluation.completed| Submission
    Kafka -->|evaluation.completed| Leaderboard
    Kafka -->|evaluation.completed| Analytics
    Leaderboard -->|STOMP /topic/leaderboard/* & /topic/events| Client
```

---

## 3. Microservice & Database Topology (13 Containers)

| Component | Port | Persistent Storage / Runtime | Core Responsibilities |
|---|---|---|---|
| `campusiq-frontend` | `80` | Nginx Alpine (`dist/`) | Serves React 19 SPA; proxies `/api/` and `/ws/` to API Gateway. |
| `campusiq-gateway` | `8080` | Stateless Netty Reactive | Centralized JWT validation, `X-User-Id`/`X-User-Role` propagation, CORS deduplication, `/api/gateway/health` probes. |
| `campusiq-auth` | `8081` | PostgreSQL (`campusiq_auth`) | User registration, BCrypt passwords, HS256 JWT issuance/refresh, admin role management (`PATCH /api/auth/users/{id}/role`). |
| `campusiq-contest` | `8082` | PostgreSQL (`campusiq_contest`) | Contest scheduling, live countdown windows, problem statements (`GET /api/contests/problems`), Kafka `contest.started`/`ended` events. |
| `campusiq-submission` | `8083` | PostgreSQL (`campusiq_submission`) | Submission persistence (`PENDING`), `submission.created` producer, status updates on `evaluation.completed`. |
| `campusiq-evaluation` | `8084` | PostgreSQL + JDK 21 / Python 3 / g++ / Node | Interactive sandbox (`POST /api/evaluations/run`) and Kafka worker compiling & running code against test suites. |
| `campusiq-leaderboard` | `8085` | Redis 7 ZSet + STOMP WS | $O(\log N)$ score aggregation and bidirectional STOMP WebSocket broadcasts (`/topic/leaderboard/{id}`, `/topic/events`). |
| `campusiq-analytics` | `8086` | PostgreSQL (`campusiq_analytics`) | Aggregates platform submissions, mean scores, and contest summaries. |
| `campusiq-notification` | `8087` | PostgreSQL (`campusiq_notification`) | Stores user alerts from Kafka events and manages read/unread state (`mark-all-read`). |
| `campusiq-postgres` | `5432` | Docker volume (`postgres_data`) | Isolated databases initialized via `backend/init-db.sql`. |
| `campusiq-redis` | `6379` | Docker volume (`redis_data`) | Contest leaderboard sorted sets and username hash lookups. |
| `campusiq-kafka` / `zookeeper` | `9092` / `2181` | Confluent 7.6 | Asynchronous event backbone decoupling submission bursts from worker execution. |

---

## 4. Key Engineering Challenges Solved

1. **Multi-Language Code Execution Sandbox (`evaluation-service`)**:
   Replaced simulated verdicts with real process isolation using `ProcessBuilder`, per-run temporary directories, compilation timeouts, runtime latency measurement (`runtimeMs`), stdout comparison, and stderr diagnostics for Java 21 (`javac`/`java`), Python 3.12 (`python3`), C++ 20 (`g++`), and JavaScript (`node`).
2. **WebSocket STOMP Routing Through API Gateway & Nginx**:
   Solved `401 Unauthorized` and path-mismatch errors on `/ws/ws/info` by permitting `/ws` in `RouteValidator`, switching the Gateway `leaderboard-ws` upstream from `ws://` to `http://` (supporting both SockJS HTTP handshake and WebSocket upgrade), and normalizing `WS_URL` in `WSContext.jsx`.
3. **Multi-Subscriber WebSocket Fan-Out**:
   Replaced single-callback slot overwriting in `WSContext.jsx` with a `Map<topic, Set<callback>>` listener registry with automatic resubscription on reconnect so `Dashboard`, `Leaderboard`, and `LiveRankDrawer` share streams cleanly.
4. **Gateway CORS & Vite Browser Polyfills**:
   Configured `api-gateway` as the single CORS authority (`DedupeResponseHeader`) and added `globalThis` initialization for `sockjs-client` compatibility in Vite 8 production builds.
5. **Production-Grade Daylight Studio Design System**:
   Built a 3-layer CSS token architecture (`design-tokens.json` → `tokens.css`) supporting WCAG AA Light (`#FAFAFA`/`#FFFFFF`) and Neutral Zinc Dark (`#09090B`) themes with `Plus Jakarta Sans` + `JetBrains Mono` typography and 0 `oxlint` warnings/errors.

---

## 5. Verification Summary

- **Code Execution Engine Unit Tests**: `CodeExecutionEngineTest` — 4/4 tests passing (`mvn test`).
- **Frontend Static Quality & Build**: `oxlint` — 0 errors, 0 warnings across 25 files; Vite production build passing.
- **Full-Stack Live API & WebSocket Checks**: Verified JWT login/registration, multi-language judge runs (`ACCEPTED` across Java, Python, JavaScript, C++), async Kafka submission evaluation (`PENDING` → `EVALUATED`), live Redis leaderboard updates, `HTTP 200` on `/ws/info`, live `04:xx:xx` contest timers, and zero browser console errors.
