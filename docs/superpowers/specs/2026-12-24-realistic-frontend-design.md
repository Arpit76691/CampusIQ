# CampusIQ Realistic Frontend Design Spec

**Goal:** Transform CampusIQ's AI-template dark-navy interface into an authentic, daylight-first engineering & academic assessment studio (with full neutral-zinc Dark Mode toggle), preserving 100% of existing API, WebSocket, authentication, RBAC, contest, problem-bank, and code-execution functionality.

**Approach Chosen:** Option 1 — Crisp Daylight Studio + Dark Mode Toggle (inspired by GitHub, Linear, and Gradescope), built using `ui-ux-pro-max`, `brand`, `design-system`, `design`, and `ui-styling` skills.

## Non-Goals & Constraints
- Preserve all backend API endpoints, auth JWT flows, RBAC view switching, contest authoring modal, live WebSocket leaderboard, and interactive judge runs.
- Strip all self-referential infrastructure buzzwords from user-facing login/overview copy ("7 Services", "O(log N) Redis ZSet", "Kafka pipelines") and replace the 4 loud demo-persona buttons with a collapsed disclosure.
- Replace the 244px SaaS left sidebar with a 56px top navigation bar + user menu + theme switcher.
- Maintain WCAG AA (>= 4.5:1) contrast across both Light (`#FAFAFA` / `#FFFFFF`) and Dark (`#09090B` / `#141417`) themes.
