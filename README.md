# Performance Review Cycle Orchestration Agent – Animated Architecture Workflow Demo

An interactive, animated seven-layer system architecture demonstration for an autonomous **Performance Review Cycle Orchestration Agent** built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion.

> **Simulation Notice:** This repository runs a deterministic client-side simulation using sample employee data (`SIMULATION – SAMPLE DATA`) with no backend, database server, or external email/HRIS integrations required.

---

## Project Overview

The **Performance Review Cycle Orchestration Agent** automates daily performance review cycle follow-ups without manual HR intervention:

- **FLOW 1 (Autonomous Daily Agent):** `Scheduler → Observe → Reason → Decide → Act → Log`
- **FLOW 2 (Dashboard Read Path):** User opens Dashboard → reads Shared Agent Database via FastAPI with RBAC enforcement

Key architectural principles:
- **No LLM for Decisions:** Policy execution is driven by a deterministic, configurable TypeScript rules engine.
- **Idempotent & Auditable:** Action intent is logged (`PENDING`) with deterministic idempotency keys before execution, then updated (`SUCCESS` or `FAILED`) with an append-only audit trail.
- **Privacy-Preserving:** Only review status and operational metadata are tracked—never appraisal text.

---

## Seven Architecture Layers

1. **Layer 1 – User and Experience Layer:** Role pills (`HR • Full access`, `HRBP • Assigned only`, `Manager • Own team only`), **Screen 1 Cycle Dashboard** (KPIs + employee table), **Screen 2 Employee Pop-up** (status badges, reminder/escalation history, HRIS filing status), **Screen 3 Activity Feed**, and **Manual Run Agent Now** (`HR only`).
2. **Layer 2 – API and Security Layer:** `FastAPI (REST API v1)`, `Login (JWT + bcrypt)`, `RBAC`, `Validation & Rate Limiting`, `Feed Polling`, `HR Controls (Pause / Resume / Correct / Retry)`, and `Health Check (GET /health)`.
3. **Layer 3 – Agent Orchestration Layer:** `APScheduler (8:00 AM)`, `Missed run catch-up`, `Single worker lock`, `Separate Agent Worker`, and the 5-stage pipeline: `OBSERVE → REASON → Configurable Rules Engine • No LLM → ACT → LOG`.
4. **Layer 4 – Action and Business Services Layer:** `Write Action Log`, `Notification Service`, `Escalation Service`, `HRIS Filing Service`, and `Metrics & KPI Service`.
5. **Layer 5 – Integration and Adapter Layer:** `PMS Adapter`, `HRIS Adapter`, `Email Adapter`, and `Exception Queue`.
6. **Layer 6 – Data and State Layer:** Shared Agent Database (PostgreSQL schema simulation) with 8 tables (`Employees`, `Review Cycles`, `Reviews`, `Reminders`, `Escalations`, `HRIS Filings`, `Action Logs`, `Agent Runs`), `Workflow State`, `Config Rule Settings`, `Audit Log`, `Seed Mock Data`, and `Privacy` guarantee.
7. **Layer 7 – External Systems Layer:** `PMS (Mock)` (`READ ONLY`), `HRIS (Simulated)` (`READ / WRITE`), and `Email (SMTP)` (`SEND ONLY`).

Includes the **Cross-Cutting Reliability • Security • Observability** bar (`Failed Action Retry`, `Idempotency`, `Structured Logs`, `Docker Compose (Optional)`, `Env Config`).

---

## Technology Stack

- **Frontend Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations:** Framer Motion (`framer-motion`)
- **Icons:** Lucide React (`lucide-react`)
- **Testing & Linting:** Vitest (`vitest`) and Oxlint (`oxlint`)

---

## Workflow Engine

The simulation engine lives in [`src/engine/`](./src/engine/):

- **Pure Decision Rules ([`decisionRules.ts`](./src/engine/decisionRules.ts)):**
  - `> 5 days` remaining → `Wait`
  - `4–5 days` remaining → `Gentle Reminder` (once per pending person)
  - `2–3 days` remaining → `Second Reminder` (once per pending person)
  - `0–1 day` remaining → `Important Reminder` (once per pending person)
  - Past due & pending (`< 0 days`) → `Escalate once to assigned HRBP`
  - Both Self & Manager `Done` → `File to HRIS` (generates simulated Record ID; marks `Completed (Late)` if completed after due date)
  - Missing or invalid email / manager / HRBP details → Send nothing and queue in `Exception Queue` (`Show HR`)
  - Successful actions → Never repeated (`NO_OP_ALREADY_DONE`)
  - Failed actions → Retry next run; after `3` consecutive failures → escalate to `Show HR`
- **State Transitions ([`workflowEngine.ts`](./src/engine/workflowEngine.ts)):** Logs `PENDING` intent before acting, updates status to `SUCCESS`/`FAILED`, maintains retry counters, prevents duplicates, and updates KPIs, tables, and activity feed.

---

## Seven Demo Scenarios

1. **Full Story:** Multi-day progression from Gentle (`25 Jun`), Second (`28 Jun`), and Important (`29 Jun`) reminders + HRIS filing to overdue HRBP escalation (`1 Jul`).
2. **Reminder:** Targets only the pending person (`Manager` or `Employee`) across reminder stages without repeating within the same stage window.
3. **Escalation:** Escalates overdue pending reviews once to the assigned HRBP and blocks duplicate escalations on subsequent runs.
4. **HRIS Filing:** Files completed reviews with generated HRIS Record IDs and flags late completions (`Completed (Late)`).
5. **Missing Details:** Halts communication (`0` sent) for invalid email/manager mappings, surfaces items in `Exception Queue`, and supports HR recovery via `Correct`.
6. **Failure and Retry:** Simulates adapter failures across attempts `1 → 2 → 3` using the same idempotency key, escalates to HR after 3 failures, and recovers via HR `Retry`.
7. **Duplicate Run:** Re-running the same cycle date executes `0` actions and blocks duplicates via idempotency keys.

---

## Animation and Interactive Controls

- **15-Stage Animated Flow:** `Scheduler → Missed Run Catch-up → Worker Lock → Agent Worker → Observe → Reason → Rules Engine → Log Intent → Act → Required Service → Adapter → External System → Update Log → Database → Dashboard`.
- **Action-Specific Colors & Packets:**
  - Reminder: **Blue** (animated email envelope packet)
  - Escalation: **Orange**
  - HRIS Filing: **Green** (animated check success indicator)
  - Failure / Missing Details: **Red**
  - Retry / Duplicate Skip: **Amber**
- **Playback Controls:** `Play`, `Pause`, `Step Back`, `Step Forward`, `Reset`, speed toggle (`0.5x`, `1x`, `2x`), clickable date timeline (`R1`–`R4`), **Presentation Mode**, live **Caption Bar**, and clickable **Component Details** inspector panels (Purpose, Inputs, Outputs) that open without interrupting playback.
- Replaying or scrubbing the timeline restores cached state snapshots without re-executing business actions.

---

## Role-Based Access Simulation

Switch roles via the top `Role:` bar or by clicking the Layer 1 `Users:` pills:

- **HR (`Full access`):** Views all 3 employees (`Aarav Mehta`, `Sara Khan`, `David Lee`), full Activity Feed, Exception Queue alerts, `Manual Run Agent Now`, and Layer 2 `HR Controls`.
- **HRBP (`Assigned only`):** Views only assigned employees (`Aarav Mehta`, `Sara Khan`) across Dashboard, Pop-up, and Activity Feed; `Run now` and `HR Controls` are disabled.
- **Manager (`Own team only`):** Views only direct reports (`Priya Sharma`, `Rohan Verma`, or `Meena Nair`) across Dashboard, Pop-up, and Activity Feed; `Run now` and `HR Controls` are disabled.

---

## Local Installation

### Prerequisites
- Node.js `>= 20` (verified on `v24.13.0`)
- npm `>= 10`

### Setup
```bash
git clone https://github.com/SARUKKESH-M/TEAM_25.git
cd TEAM_25
npm install
```

---

## Development and Production Build Commands

```bash
# Start development server with HMR
npm run dev

# Run all unit tests (Vitest)
npm test

# Run linter (Oxlint)
npm run lint

# Type-check and build production bundle (dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## Vercel Deployment Instructions

1. Push this repository to GitHub (`https://github.com/SARUKKESH-M/TEAM_25`).
2. Sign in to [Vercel](https://vercel.com/) and click **Add New → Project**.
3. Import the `SARUKKESH-M/TEAM_25` repository.
4. Confirm the build settings (auto-detected for Vite):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
5. Click **Deploy** — no environment variables or backend services are required.
