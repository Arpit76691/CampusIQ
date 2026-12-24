# CampusIQ — Viva, Presentation & Resume Pack

## 1. Two-Minute Live Demo Walkthrough
1. **Sign In (`/login`)**: Point out the institutional sign-in portal, light/dark toggle, and the collapsed `"Sandbox & evaluation accounts"` drawer. Sign in as **Admin** or **Student**.
2. **Overview (`/`)**: Highlight the `Live Stream` WebSocket status pill, live ticking contest countdown (`Live · HH:MM:SS`), resolved standings in **Top Standings**, 12-week **Practice Cadence** heatmap built from submission timestamps, and real-time **Live Activity Feed**.
3. **Coding Workspace (`/contest/1`)**: Open the live contest, switch between `Q1` / `Q2` / `Q3`, write a Two Sum solution in Python or Java, click **Run Code** (`Ctrl+Enter`) to execute inside `evaluation-service`, and then **Submit** (`Ctrl+Shift+Enter`) to show the async Kafka → Redis → WebSocket update in **Standings** (`LiveRankDrawer`).
4. **Admin & Authoring**: Open **+ New contest** to create an assessment in PostgreSQL (immediately visible in **Problemset** and **Contests**), and show the **Analytics** health probes across all 11 backend & data components.

---

## 2. Common Viva & Technical Interview Questions

**Q1: Why use Apache Kafka between `submission-service` and `evaluation-service` instead of a direct REST call?**  
**A:** Compiling and executing user code (`javac`, `g++`, `python3`) is CPU-heavy and unpredictable. During the final minutes of a contest when hundreds of students submit simultaneously, synchronous HTTP calls would exhaust thread pools and cause timeouts. Kafka buffers `submission.created` events durably so evaluation workers process them asynchronously at controlled concurrency, then publish `evaluation.completed` back to Submission, Leaderboard, and Analytics services.

**Q2: How does the live leaderboard update in real time?**  
**A:** When `leaderboard-service` consumes an `evaluation.completed` event with a positive score, it updates the student's cumulative score in a Redis Sorted Set (`ZINCRBY` — $O(\log N)$ complexity), queries the top 10 (`ZREVRANGE` with scores), and broadcasts the snapshot over STOMP WebSockets (`/topic/leaderboard/{contestId}`) through the API Gateway and Nginx proxy directly to connected browsers.

**Q3: Why is `api-gateway` configured with `http://` instead of `ws://` for the `/ws/**` route?**  
**A:** The frontend uses `sockjs-client`, which initiates an HTTP `GET /ws/info` capability probe before upgrading to a WebSocket connection. Routing `/ws/**` to `http://leaderboard-service:8085` allows Spring Cloud Gateway to serve both the initial HTTP SockJS handshake and the subsequent `Upgrade: websocket` frame tunnel.

**Q4: How do you isolate databases between microservices?**  
**A:** Each stateful service (`auth`, `contest`, `submission`, `evaluation`, `analytics`, `notification`) connects to its own logical database (`campusiq_auth`, `campusiq_contest`, etc.) initialized via `backend/init-db.sql`, enforcing service ownership with zero cross-service table joins.

**Q5: How do you prevent untrusted user code or runtime errors from crashing the judge service?**  
**A:** `CodeExecutionEngine` isolates each execution inside a unique temporary directory, enforces per-testcase execution time limits, captures stdout/stderr streams cleanly, treats non-zero exit codes or missing compilers gracefully as structured verdicts (`COMPILATION_ERROR`, `RUNTIME_ERROR`, `TIME_LIMIT_EXCEEDED`, `WRONG_ANSWER`), and cleans up temporary files in a `finally` block.

**Q6: Why separate Context objects (`authStore.js`, `themeStore.js`, `wsStore.js`) from `.jsx` Providers?**  
**A:** Vite Fast Refresh requires modules exporting React components not to mix non-component exports, and Windows has a case-insensitive filesystem where `authContext.js` vs `AuthContext.jsx` would collide on extensionless imports. Separating `.js` context stores with distinct names guarantees clean builds on both Windows and Linux/Docker with zero linter warnings.

---

## 3. Resume Project Bullet Points (ATS-Ready)

**CampusIQ — Distributed Competitive Coding & Skill Benchmarking Platform** | *Java 21, Spring Boot, Kafka, Redis, PostgreSQL, React 19, Docker*
- Architected an **8-microservice event-driven backend** behind Spring Cloud Gateway with JWT RBAC (`ADMIN`, `FACULTY`, `STUDENT`), per-service **PostgreSQL 16** schemas, and **13 containerized services** orchestrated via Docker Compose.
- Built a multi-language code execution sandbox (**Java 21, Python 3.12, C++ 20, Node.js**) consuming **Apache Kafka** `submission.created` streams and publishing automated test verdicts and execution timings.
- Implemented sub-second live contest standings using **Redis Sorted Sets** ($O(\log N)$) and bidirectional **STOMP/SockJS WebSockets** with multi-subscriber topic fan-out to a **React 19 + Monaco Editor** workspace.
- Engineered a token-driven **Daylight Studio & Neutral Dark Mode** frontend (`Plus Jakarta Sans` + `JetBrains Mono`) with 12-week submission activity heatmaps, topic radar analytics, and zero lint errors/warnings.
