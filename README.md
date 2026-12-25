<div align="center">

# Performance Review Cycle Orchestration Agent
### Animated Seven-Layer Architecture & Deterministic Workflow Simulation

An interactive visual system demonstrating how an autonomous, rule-driven orchestration agent eliminates manual HR follow-ups through deterministic decision rules, idempotent execution, role-scoped visibility, and full auditability.

[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](./package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](./tsconfig.app.json)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](./vite.config.ts)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](./src/index.css)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-15.0-0055FF?style=for-the-badge&logo=framer&logoColor=white)](./package.json)
[![Vitest](https://img.shields.io/badge/Vitest-28_Tests_Passing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](./src/engine/__tests__/workflowEngine.test.ts)
[![Oxlint](https://img.shields.io/badge/Oxlint-0_Warnings-10B981?style=for-the-badge)](./.oxlintrc.json)

> **Simulation Notice (`SIMULATION – SAMPLE DATA`):** This application is a deterministic, client-side interactive architecture simulation using sample employee data. No external backend, live database, or real email/HRIS integrations are connected.

*Live Deployment URL: Pending deployment (deployable directly to Vercel as a static Vite application — see [Deployment](#deployment)).*

<br />

<img src="./TEAM_25_FINAL_ARCHITECTURE.png" alt="Performance Review Cycle Orchestration Agent Seven-Layer System Architecture" width="960" />

</div>

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [System Architecture](#system-architecture)
4. [Architecture Principles](#architecture-principles)
5. [Technology Stack](#technology-stack)
6. [Workflow Decision Engine](#workflow-decision-engine)
7. [Seven Demonstration Scenarios](#seven-demonstration-scenarios)
8. [Animated Workflow and Controls](#animated-workflow-and-controls)
9. [Role-Based Access Simulation](#role-based-access-simulation)
10. [Project Structure](#project-structure)
11. [Installation and Local Setup](#installation-and-local-setup)
12. [Development Commands](#development-commands)
13. [Testing and Quality Assurance](#testing-and-quality-assurance)
14. [Deployment](#deployment)
15. [Simulation Limitations](#simulation-limitations)
16. [Privacy and Security Design](#privacy-and-security-design)
17. [Future Enhancements](#future-enhancements)
18. [Contributing](#contributing)
19. [License](#license)
20. [Acknowledgements](#acknowledgements)

---

## Project Overview

### The Performance Review Follow-Up Problem
During quarterly or annual performance review cycles, HR teams spend significant manual effort tracking review deadlines across spreadsheets, checking which employees or managers still have pending assessments, sending repetitive reminder emails, escalating overdue reviews to HR Business Partners (HRBPs), and verifying completed reviews are filed into the Human Resource Information System (HRIS).

Manual coordination introduces three operational bottlenecks:
- **High Administrative Overhead:** HR operators manually cross-reference Performance Management System (PMS) status against HRIS org hierarchies daily.
- **Inconsistent Communication & Duplicate Pings:** Without strict tracking, reminders can be sent to people who already completed their reviews or repeated multiple times for the same stage.
- **Lack of Auditability:** Ad-hoc follow-ups make it difficult to verify who was notified, when an escalation occurred, or why a filing failed.

### What This Application Demonstrates
The **Performance Review Cycle Orchestration Agent** models a production-inspired, seven-layer enterprise architecture as a live, step-by-step interactive workflow simulation:
- **Deterministic Automation:** Every reminder, escalation, filing, retry, and exception route is decided by pure, unit-tested TypeScript policy rules—**not** probabilistic LLM inference.
- **Full Transparency:** Users can watch data packets travel across the seven layers in real time, inspect individual component inputs/outputs, scrub across cycle dates, and verify how role permissions filter the UI.
- **Reliability First:** Intent logging, deterministic idempotency keys, retry counters, and exception queues ensure zero duplicate notifications or HRIS filings.

---

## Key Features

| Feature | Summary |
| :--- | :--- |
| **Automated Daily Workflow Simulation** | Models autonomous daily scheduler runs across multi-day review cycles without manual intervention. |
| **Deterministic Decision Engine** | Pure TypeScript rules engine mapping days remaining, completion status, validation, and retry history to exact actions. |
| **Seven-Layer Architecture Visualization** | Custom SVG-connected layout covering Experience, API/Security, Orchestration, Services, Adapters, Data/State, and External Systems. |
| **Animated 15-Stage Execution Flow** | Step-by-step Framer Motion traversal from `Scheduler` through `Database` and `Dashboard` refresh. |
| **Reminder & Escalation Handling** | Stage-based notifications (`Gentle`, `Second`, `Important`) sent only to pending persons, plus single HRBP escalation when overdue. |
| **Simulated HRIS Filing** | Generates sequential simulated HRIS Record IDs (`HRIS-2026-001`, etc.) when both Self and Manager reviews complete, flagging late filings. |
| **Failure Handling & Retries** | Tracks consecutive failures per idempotency key, retries on subsequent runs, and escalates to HR after 3 consecutive failures. |
| **Idempotency & Duplicate Prevention** | Logs `PENDING` intent before execution and blocks re-execution once an action is recorded as `SUCCESS`. |
| **Role-Based Access Simulation** | Switch between `HR`, `HRBP`, and `Manager` views with synchronized scoping across Dashboard, Employee Pop-up, Activity Feed, and controls. |
| **Interactive Workflow Playback** | Includes `Play`, `Pause`, `Resume`, `Step Back`, `Step Forward`, `Reset`, `0.5x`/`1x`/`2x` speeds, and a clickable date timeline. |
| **Component Inspection Panels** | Clicking any architecture block opens a non-blocking panel detailing its purpose, inputs, and outputs without pausing playback. |
| **Presentation Mode** | Condenses top chrome for clean demos while retaining the simulation banner, controls, and live caption bar. |

---

## System Architecture

The UI reproduces the seven-layer system topology defined in [`TEAM_25_FINAL_ARCHITECTURE.png`](./TEAM_25_FINAL_ARCHITECTURE.png), implemented across modular components in [`src/components/`](./src/components/).

> **Architecture Simulation Note:** Components representing `FastAPI`, `PostgreSQL`, `APScheduler`, `SMTP`, `PMS (Mock)`, and `HRIS (Simulated)` are client-side simulation blocks modeled in TypeScript state. There is no live backend server, PostgreSQL instance, or outbound SMTP relay in this repository.

### Primary Data Flows

- **FLOW 1 — Autonomous Daily Agent Execution:**
  ```text
  Scheduler → Observe → Reason → Decide (Rules Engine) → Act (Services & Adapters) → Log (Shared Agent DB)
  ```
- **FLOW 2 — Dashboard Read & Control Path:**
  ```text
  Dashboard (React UI) → API & RBAC Layer (FastAPI) → Shared Agent Database → Dashboard Views
  ```

### Layer-by-Layer Breakdown

| Layer | Name | Key Components | Implementation |
| :--- | :--- | :--- | :--- |
| **Layer 1** | **User & Experience Layer** | Role Pills (`HR`, `HRBP`, `Manager`), **Screen 1** Cycle Dashboard, **Screen 2** Employee Pop-up, **Screen 3** Activity Feed, **Manual Run Agent Now** | [`Layer1Experience.tsx`](./src/components/Layer1Experience.tsx) |
| **Layer 2** | **API & Security Layer** | `FastAPI (REST API v1)`, `Login (JWT + bcrypt)`, `RBAC`, `Validation & Rate Limiting`, `Feed Polling`, `HR Controls (Pause / Resume / Correct / Retry)`, `Health Check` | [`Layer2ApiSecurity.tsx`](./src/components/Layer2ApiSecurity.tsx) |
| **Layer 3** | **Agent Orchestration Layer** | `APScheduler (8:00 AM)`, `Missed run catch-up`, `Single worker lock`, `Separate Agent Worker`, `OBSERVE → REASON → Configurable Rules Engine • No LLM → ACT → LOG` | [`Layer3Orchestration.tsx`](./src/components/Layer3Orchestration.tsx) |
| **Layer 4** | **Action & Business Services Layer** | `Write Action Log`, `Notification Service`, `Escalation Service`, `HRIS Filing Service`, `Metrics & KPI Service` | [`Layer4Services.tsx`](./src/components/Layer4Services.tsx) |
| **Layer 5** | **Integration & Adapter Layer** | `PMS Adapter`, `HRIS Adapter`, `Email Adapter`, `Exception Queue` | [`Layer5Integration.tsx`](./src/components/Layer5Integration.tsx) |
| **Layer 6** | **Data & State Layer** | Shared Agent Database with 8 tables (`Employees`, `Review Cycles`, `Reviews`, `Reminders`, `Escalations`, `HRIS Filings`, `Action Logs`, `Agent Runs`), `Workflow State`, `Config Rule Settings`, `Audit Log`, `Seed Mock Data`, `Privacy` notice | [`Layer6DataState.tsx`](./src/components/Layer6DataState.tsx) |
| **Layer 7** | **External Systems Layer** | `PMS (Mock)` (`READ ONLY`), `HRIS (Simulated)` (`READ / WRITE`), `Email (SMTP)` (`SEND ONLY`) | [`Layer7External.tsx`](./src/components/Layer7External.tsx) |
| **Cross-Cutting** | **Reliability • Security • Observability** | `Failed Action Retry`, `Idempotency`, `Structured Logs`, `Docker Compose (Optional)`, `Env Config` | [`CrossCuttingFooter.tsx`](./src/components/CrossCuttingFooter.tsx) |

---

## Architecture Principles

1. **Deterministic Rules Instead of LLMs:** Review orchestration involves compliance-sensitive communications and system-of-record writes. Using pure TypeScript rule evaluation guarantees predictable, testable behavior for every deadline threshold.
2. **Idempotent Execution:** Every reminder, escalation, and HRIS filing derives a deterministic key (`${cycleId}:${employeeId}:${actionType}:${stage}:${recipientRole}`). Once an action succeeds, duplicate runs are safely skipped.
3. **Action Intent Logging:** Before any simulated notification, escalation, or filing executes, an intent record (`status: 'PENDING'`) is written to `Action Logs` and subsequently updated to `'SUCCESS'` or `'FAILED'`.
4. **Append-Only Audit Trail:** Every evaluation, skip, failure, HR intervention, and filing writes a structured entry (`who`, `what`, `when`, `result`, `why`) into the simulated `Audit Log`.
5. **Privacy-Preserving Status Tracking:** The engine stores only cycle dates, pending roles, reminder history, and simulated record IDs—no appraisal text or ratings are collected.
6. **Separation of Decision Logic & Animation Logic:** Business evaluation and state transitions reside in [`decisionRules.ts`](./src/engine/decisionRules.ts) and [`workflowEngine.ts`](./src/engine/workflowEngine.ts), while visual step sequencing lives independently in [`animationTimeline.ts`](./src/engine/animationTimeline.ts). Replaying or scrubbing animations never re-executes business actions.
7. **Failure Recovery & Retry Handling:** Transient failures increment per-key retry counters and automatically retry on the next run; reaching 3 consecutive failures halts automatic retries and escalates to the HR `Exception Queue` until HR invokes `Retry`.

---

## Technology Stack

All packages below match [`package.json`](./package.json) and [`package-lock.json`](./package-lock.json):

| Technology | Version | Role in Project |
| :--- | :--- | :--- |
| **React** | `^19.3.1` | Component-based UI rendering and shared simulation state management |
| **TypeScript** | `~7.1.2` | Strict static typing for engine contracts, rules, scenarios, and UI props |
| **Vite** | `^8.4.5` | Fast development server with HMR and optimized production bundling |
| **Tailwind CSS** | `^4.3.5` | Responsive utility-first styling integrated via `@tailwindcss/vite` |
| **Framer Motion** | `^15.0.3` | Animated data packets, path drawing, email envelopes, and filing badges |
| **Lucide React** | `^1.96.0` | Crisp iconography for playback controls, badges, role locks, and inspectors |
| **Vitest** | `^5.1.2` | Unit test runner validating decision rules, scenarios, timelines, and RBAC |
| **Oxlint** | `^1.98.0` | High-speed static linting for React and TypeScript code quality |

---

## Workflow Decision Engine

Implemented as a pure function (`evaluateEmployeeReview`) in [`src/engine/decisionRules.ts`](./src/engine/decisionRules.ts) and executed by `runAgentCycle` in [`src/engine/workflowEngine.ts`](./src/engine/workflowEngine.ts):

### Policy Rules

| Condition | Decision | Action / Outcome |
| :--- | :--- | :--- |
| **Missing or invalid details** (Employee email, Manager name/email, or HRBP email) | `SHOW_HR_MISSING_DETAILS` | Send **nothing**; surface item in HR `Exception Queue`. |
| **Both Self & Manager `Done`** (and valid details) | `FILE_HRIS` | Generate simulated HRIS Record ID; mark **`Completed (Late)`** if completed or filed after due date. |
| **Past due & pending** (`daysLeft < 0`) | `ESCALATE_HRBP` | Escalate **once** per cycle to assigned HRBP. |
| **More than 5 days remaining** (`daysLeft > 5`) | `WAIT` | Take no action; wait until reminder window. |
| **4–5 days remaining** | `SEND_REMINDER` (`GENTLE`) | Send **Gentle Reminder** once per pending person. |
| **2–3 days remaining** | `SEND_REMINDER` (`SECOND`) | Send **Second Reminder** once per pending person. |
| **0–1 day remaining** | `SEND_REMINDER` (`IMPORTANT`) | Send **Important Reminder** once per pending person. |
| **Successful action already logged** | `NO_OP_ALREADY_DONE` | **Never repeat**; increment `duplicatesPrevented`. |
| **Failed action (`failureCount < 3`)** | Retry on next run | Re-attempt using the exact same idempotency key. |
| **3 consecutive failures (`failureCount >= 3`)** | `SHOW_HR_MAX_RETRIES` | Stop auto-retrying; escalate to HR `Exception Queue`. |

### Execution Mechanics
- **Pending-Recipient Identification:** `identifyPendingTargets` inspects `selfStatus` and `managerStatus` independently so only the pending person(s) receive reminders (`Employee`, `Manager`, or both with separate idempotency keys).
- **Intent Logging & State Transitions:** `runAgentCycle` writes a `PENDING` log entry before simulating adapter execution, updates it to `SUCCESS` or `FAILED`, updates retry counters (`failureCounts`), appends `Audit Log` and `Agent Runs` entries, and refreshes KPI metrics (`On-Time %`, `Cycle Time`, `Error Rate`).

---

## Seven Demonstration Scenarios

All sample data and scenarios are defined centrally in [`src/data/architectureData.ts`](./src/data/architectureData.ts) using three sample employees (**Aarav Mehta**, **Sara Khan**, **David Lee**) and baseline historical KPIs (`92%` On-Time, `18 days` Cycle Time, `1.2%` Error Rate). Selecting any scenario resets state cleanly.

| # | Scenario | Purpose | Expected Demonstration Outcome |
| :-: | :--- | :--- | :--- |
| **1** | **Full Story** | Walk through a complete multi-day cycle lifecycle. | `25 Jun` sends Gentle reminders to Priya Sharma & Sara Khan and files David Lee (`HRIS-2026-001`); `28 Jun` sends Second; `29 Jun` sends Important; `1 Jul` escalates Aarav & Sara once to HRBP. |
| **2** | **Reminder** | Validate stage-based targeting and pending-person isolation. | Reminds **only** the pending party (`Manager` for Aarav, `Employee` for Sara) across `Gentle`, `Second`, and `Important` windows without repeating within the same stage. |
| **3** | **Escalation** | Verify overdue escalation and deduplication. | On `1 Jul`, escalates overdue pending reviews (`Aarav Mehta`, `Sara Khan`) once to `Assigned HRBP`; re-running on `2 Jul` prevents duplicate escalations. |
| **4** | **HRIS Filing** | Demonstrate on-time vs. late HRIS filing. | Files `David Lee` on time (`28 Jun`, `filedLate: false`) and marks post-due completion (`Sara Khan`, `1 Jul`) as `Completed (Late)` (`filedLate: true`). |
| **5** | **Missing Details** | Prove validation guards prevent invalid sends. | Blocks reminders (`0` sent) for Aarav's missing manager email and Sara's invalid email, queues 2 HR exceptions, files valid `David Lee`, and recovers via HR `Correct`. |
| **6** | **Failure and Retry** | Demonstrate transient fault recovery and 3-failure HR gating. | Retries Aarav's reminder with the same idempotency key across runs `1 → 2 → 3`, escalates to `Show HR` on failure 3, halts auto-retries on run 4, and recovers via HR `Retry`. |
| **7** | **Duplicate Run** | Verify idempotency on repeated same-day triggers. | Run 1 (`25 Jun`) executes 3 actions; Run 2 (`25 Jun`) executes `0` actions and blocks `3` duplicates. |

---

## Animated Workflow and Controls

Built with Framer Motion in [`src/components/ArchitectureConnectors.tsx`](./src/components/ArchitectureConnectors.tsx), [`src/engine/animationTimeline.ts`](./src/engine/animationTimeline.ts), and [`src/components/WorkflowControlsBar.tsx`](./src/components/WorkflowControlsBar.tsx).

### 15-Stage Execution Order
```text
1. Scheduler → 2. Missed Run Catch-up → 3. Worker Lock → 4. Agent Worker →
5. Observe → 6. Reason → 7. Rules Engine → 8. Log Intent → 9. Act →
10. Required Service → 11. Adapter → 12. External System →
13. Update Log → 14. Database → 15. Dashboard
```

### Visual Feedback & Color Coding
- **Action-Specific Colors:**
  - **Reminder:** Blue (`#2563EB`) with an animated **email envelope** packet (`Mail` icon)
  - **Escalation:** Orange (`#EA580C`)
  - **HRIS Filing:** Green (`#16A34A`) with an animated **success checkmark** (`CheckCircle2`)
  - **Failure / Missing Details:** Red (`#DC2626`) with an alert indicator routing to `Exception Queue`
  - **Retry / Duplicate Skip:** Amber (`#D97706`)
- **Selective Activation & Rule Highlighting:** Active nodes glow in the action's color while inactive nodes dim (`opacity-40`); only the required Layer 4 service, Layer 5 adapter, Layer 7 external system, Layer 6 DB tables, and exact matching rule inside `Configurable Rules Engine • No LLM` highlight.

### Interactive Controls
- **Play / Pause / Resume:** Plays through scheduled scenario dates using a single timer; pausing holds the current frame; pressing Play after finishing replays cached frames without re-running business logic.
- **Step Back / Step Forward:** Scrubs individual frames and restores exact `stateSnapshot` objects per step.
- **Reset:** Clears recorded frames and restores the active scenario's initial state.
- **Playback Speed:** Switch between `0.5x`, `1x`, and `2x` speeds.
- **Clickable Date Timeline (`R1`–`R4`):** Jump backward to previously executed runs without re-execution or advance to future dates.
- **Presentation Mode:** Hides secondary header/footer chrome while keeping the `SIMULATION – SAMPLE DATA` badge, controls, and enlarged **Caption Bar** visible.
- **Component Details Inspector:** Clicking any architecture card opens [`ComponentDetailsPanel.tsx`](./src/components/ComponentDetailsPanel.tsx) with its Purpose, Inputs, and Outputs without interrupting playback.

---

## Role-Based Access Simulation

RBAC scoping is implemented in [`src/engine/roleVisibility.ts`](./src/engine/roleVisibility.ts) and accessible from both the top `Role:` switcher and Layer 1 `Users:` pills:

| Role | Employee Table & Pop-up Scope | Activity Feed Scope | Operational Controls (`Run now`, `Pause / Resume / Correct / Retry`, `Exception Queue`) |
| :--- | :--- | :--- | :--- |
| **HR (`Full access`)** | All 3 employees (`Aarav Mehta`, `Sara Khan`, `David Lee`) | All cycle events & HR notices | **Full access** |
| **HRBP (`Assigned only`)** | Assigned employees (`Aarav Mehta`, `Sara Khan`) | Events for assigned employees only | **Disabled / Restricted (`HR only`)** |
| **Manager (`Own team only`)** | Direct report only (`Priya Sharma` → `Aarav Mehta`; `Rohan Verma` → `Sara Khan`; `Meena Nair` → `David Lee`) | Events for own team only | **Disabled / Restricted (`HR only`)** |

---

## Project Structure

```text
TEAM_25/
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── TEAM_25_FINAL_ARCHITECTURE.png
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── public/
│   └── favicon.svg
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── ArchitectureConnectors.tsx
    │   ├── ComponentDetailsPanel.tsx
    │   ├── CrossCuttingFooter.tsx
    │   ├── HeaderSection.tsx
    │   ├── Layer1Experience.tsx
    │   ├── Layer2ApiSecurity.tsx
    │   ├── Layer3Orchestration.tsx
    │   ├── Layer4Services.tsx
    │   ├── Layer5Integration.tsx
    │   ├── Layer6DataState.tsx
    │   ├── Layer7External.tsx
    │   ├── LayerBadgeSidebar.tsx
    │   └── WorkflowControlsBar.tsx
    ├── data/
    │   ├── architectureData.ts
    │   └── componentDetails.ts
    └── engine/
        ├── animationTimeline.ts
        ├── decisionRules.ts
        ├── highlightStyles.ts
        ├── roleVisibility.ts
        ├── types.ts
        ├── workflowEngine.ts
        └── __tests__/
            ├── animationTimeline.test.ts
            ├── interactiveControls.test.ts
            └── workflowEngine.test.ts
```

---

## Installation and Local Setup

### Prerequisites
[`package.json`](./package.json) does not define an `engines` field; its Vite (`^8.4.5`) dependency specifies **Node.js `^20.19.0 || >=22.12.0`**. The project was built and verified on Node.js `v24.13.0` and npm `11.6.2`.

### Quick Start
```bash
git clone https://github.com/SARUKKESH-M/TEAM_25.git
cd TEAM_25
npm install
npm run dev
```

Once started, open the local Vite URL printed in your terminal (typically `http://localhost:5173/`).

---

## Development Commands

Start the local development server with Hot Module Replacement (HMR):
```bash
npm run dev
```

Run the full unit test suite once via Vitest:
```bash
npm test
```

Run static code analysis across the codebase via Oxlint:
```bash
npm run lint
```

Type-check (`tsc -b`) and build the production bundle into `dist/`:
```bash
npm run build
```

Preview the compiled `dist/` production build locally:
```bash
npm run preview
```

---

## Testing and Quality Assurance

All automated checks were executed against the source code:

| Check | Command | Verified Result |
| :--- | :--- | :--- |
| **Unit Tests** | `npm test` (`vitest run`) | **28 passed (28)** across **3 test files** ([`workflowEngine.test.ts`](./src/engine/__tests__/workflowEngine.test.ts): 20, [`interactiveControls.test.ts`](./src/engine/__tests__/interactiveControls.test.ts): 5, [`animationTimeline.test.ts`](./src/engine/__tests__/animationTimeline.test.ts): 3) |
| **Linter** | `npm run lint` (`oxlint`) | **0 warnings, 0 errors** across 27 files |
| **Production Build** | `npm run build` (`tsc -b && vite build`) | **Passed** — clean TypeScript compilation and Vite bundle output (`dist/`) |

> **Verification Scope Note:** Automated browser/DOM visual testing via Chrome DevTools was not executed in this environment; UI layout, responsiveness, connectors, and interactive controls were verified via TypeScript strict checking, Oxlint, Vite bundling, and unit test coverage of state and timeline logic.

---

## Deployment

This project builds to a purely static SPA bundle (`dist/`) and can be deployed directly on **Vercel**:

1. Sign in to [Vercel](https://vercel.com/) and select **Add New → Project**.
2. Import the `https://github.com/SARUKKESH-M/TEAM_25` GitHub repository.
3. Verify the build settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
4. Click **Deploy** — no environment variables or backend services are required for the simulation.

---

## Simulation Limitations

- **Client-Side Only:** All orchestration, database tables, adapters, and external systems run in browser React state.
- **Sample Employee Dataset:** Uses three static sample employees (`Aarav Mehta`, `Sara Khan`, `David Lee`) with baseline sample metrics (`92%` On-Time, `18 days` Cycle Time, `1.2%` Error Rate).
- **No Real Email Delivery:** Reminder and escalation actions simulate SMTP dispatch without sending real emails.
- **No Live PMS or HRIS Connections:** HRIS Record IDs and PMS statuses are simulated locally.
- **No Production Database:** Refreshing the browser resets in-memory state; PostgreSQL's 8 tables are modeled in TypeScript state.
- **Simulated RBAC:** Role switching (`HR`, `HRBP`, `Manager`) demonstrates UI and control scoping without real login credentials or JWT verification.

---

## Privacy and Security Design

- **Minimal Metadata Footprint:** Only cycle due dates, `Self` / `Manager` completion statuses, contact/HRBP mappings, reminder/escalation history, idempotency keys, and simulated filing IDs are tracked.
- **Zero Appraisal Content Stored:** Qualitative review feedback, ratings, compensation notes, and performance text are intentionally excluded from the architecture and state model.
- **Least-Privilege Scoping:** The UI models strict RBAC boundaries and isolates HR-only administrative actions (`Run now`, `Pause`, `Resume`, `Correct`, `Retry`, `Exception Queue`) from HRBP and Manager views.

---

## Future Enhancements

The following capabilities are **not implemented** in the current simulation and represent planned production extensions:

- **Production API & Database:** Implement the FastAPI REST v1 service backed by PostgreSQL with Alembic migrations for all 8 tables.
- **Real Authentication & Authorization:** Add JWT issuance, bcrypt password hashing (or enterprise SSO/OAuth), and server-enforced RBAC middleware.
- **Secure PMS & HRIS Adapters:** Connect production REST/webhook integrations with circuit breakers, timeouts, and schema validation.
- **Live Notification Delivery:** Integrate production SMTP / transactional email providers with template rendering and bounce handling.
- **Persistent Audit Logging & Scheduling:** Run APScheduler / distributed worker locks in Docker Compose with persistent append-only audit storage.
- **Production Observability:** Export structured OpenTelemetry logs, `/health` readiness probes, and alerting dashboards.

---

## Contributing

1. Fork the repository and create a feature branch (`git checkout -b feature/your-change`).
2. Make focused changes while keeping decision logic and animation timelines decoupled.
3. Verify all checks pass before opening a pull request:
   ```bash
   npm test
   npm run lint
   npm run build
   ```
4. Submit a pull request describing the change and test coverage.

---

## License

No `LICENSE` file is currently specified in this repository. Please contact the repository owner ([SARUKKESH-M](https://github.com/SARUKKESH-M)) to clarify reuse or licensing permissions before redistributing or modifying this project.

---

## Acknowledgements

- Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, Vitest, and Oxlint.
- Architecture visualization based on [`TEAM_25_FINAL_ARCHITECTURE.png`](./TEAM_25_FINAL_ARCHITECTURE.png).
