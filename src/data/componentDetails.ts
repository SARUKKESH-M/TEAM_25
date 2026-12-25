export interface ComponentDetailInfo {
  id: string;
  title: string;
  layer: string;
  purpose: string;
  inputs: string[];
  outputs: string[];
}

export const COMPONENT_DETAILS: Record<string, ComponentDetailInfo> = {
  'screen-1': {
    id: 'screen-1',
    title: 'Screen 1: Cycle Dashboard',
    layer: 'Layer 1 • User & Experience Layer',
    purpose:
      'Displays cycle-level KPIs (On-Time %, Cycle Time, Error Rate) and role-scoped review status rows for employees.',
    inputs: ['FastAPI REST v1 cycle summary', 'RBAC-filtered employee review records'],
    outputs: ['Employee selection events', 'Live status & completion visibility'],
  },
  'screen-2': {
    id: 'screen-2',
    title: 'Screen 2: Employee Pop-up',
    layer: 'Layer 1 • User & Experience Layer',
    purpose:
      'Shows individual employee assessment progress, chronological reminder/escalation history, and HRIS filing confirmation.',
    inputs: ['Selected employee record', 'Reminder & escalation history from DB'],
    outputs: ['Audit transparency per employee', 'HRIS Record ID verification'],
  },
  'screen-3': {
    id: 'screen-3',
    title: 'Screen 3: Activity Feed',
    layer: 'Layer 1 • User & Experience Layer',
    purpose:
      'Streams chronological notifications, HRBP escalations, HRIS filings, retries, and duplicate preventions filtered by role.',
    inputs: ['Feed Polling endpoint', 'Agent run & action log summaries'],
    outputs: ['Real-time operational visibility for HR, HRBP, and Managers'],
  },
  'manual-run': {
    id: 'manual-run',
    title: 'Manual Run Agent Now',
    layer: 'Layer 1 • User & Experience Layer',
    purpose:
      'Allows HR users to manually trigger an orchestration cycle for demos, testing, or catch-up runs.',
    inputs: ['HR role authorization', 'Run Now click trigger'],
    outputs: ['POST trigger to FastAPI', 'Starts daily agent pipeline'],
  },
  'l2-fastapi': {
    id: 'l2-fastapi',
    title: 'FastAPI (REST API v1)',
    layer: 'Layer 2 • API & Security Layer',
    purpose:
      'Provides versioned REST endpoints connecting the React UI to the Shared Agent Database and agent trigger controls.',
    inputs: ['Authenticated HTTPS requests from React UI'],
    outputs: ['Validated JSON responses', 'Manual run dispatch to Layer 3'],
  },
  'l2-login': {
    id: 'l2-login',
    title: 'Login & Authentication',
    layer: 'Layer 2 • API & Security Layer',
    purpose:
      'Authenticates users using JWT tokens and bcrypt-hashed credentials before allowing access to review metadata.',
    inputs: ['User credentials / JWT bearer token'],
    outputs: ['Verified identity & role claims'],
  },
  'l2-rbac': {
    id: 'l2-rbac',
    title: 'RBAC (Role-Based Access Control)',
    layer: 'Layer 2 • API & Security Layer',
    purpose:
      'Enforces strict data scoping so HR sees all records, HRBP sees assigned records, and Managers see only their direct team.',
    inputs: ['JWT role claims (HR / HRBP / Manager)', 'Requested resource scope'],
    outputs: ['Scoped query filter', 'HR-only control authorization'],
  },
  'l2-validation': {
    id: 'l2-validation',
    title: 'Validation & Rate Limiting',
    layer: 'Layer 2 • API & Security Layer',
    purpose:
      'Protects API endpoints against malformed payloads, injection risks, and excessive polling or trigger requests.',
    inputs: ['Incoming API parameters and request rates'],
    outputs: ['Sanitized payloads', '429/422 rejections on invalid traffic'],
  },
  'l2-feed-polling': {
    id: 'l2-feed-polling',
    title: 'Feed Polling',
    layer: 'Layer 2 • API & Security Layer',
    purpose:
      'Periodically fetches updated activity feed events and KPI counters so the dashboard stays synchronized without manual refresh.',
    inputs: ['Periodic UI poll requests', 'Shared Agent Database views'],
    outputs: ['Latest Activity Feed items & KPI counts'],
  },
  'l2-hr-controls': {
    id: 'l2-hr-controls',
    title: 'HR Controls',
    layer: 'Layer 2 • API & Security Layer',
    purpose:
      'Grants HR operators controls to Pause/Resume scheduled runs, Correct invalid contact mappings, and Retry failed actions.',
    inputs: ['HR-authorized control actions (Pause, Resume, Correct, Retry)'],
    outputs: ['Updated workflow state', 'Resolved exception flags & re-queued actions'],
  },
  'l2-health-check': {
    id: 'l2-health-check',
    title: 'Health Check (GET /health)',
    layer: 'Layer 2 • API & Security Layer',
    purpose:
      'Reports API uptime, database connectivity, and worker readiness for monitoring and container orchestration.',
    inputs: ['Health probe GET /health'],
    outputs: ['Service & DB readiness status'],
  },
  'l3-apscheduler': {
    id: 'l3-apscheduler',
    title: 'APScheduler (8:00 AM)',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Triggers the autonomous agent once daily at 8:00 AM in the configured company timezone without HR intervention.',
    inputs: ['Daily cron schedule (8:00 AM)', 'Manual Run trigger from FastAPI'],
    outputs: ['Scheduled run execution signal'],
  },
  'l3-catch-up': {
    id: 'l3-catch-up',
    title: 'Missed Run Catch-up',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Detects missed daily runs after downtime and schedules safe catch-up execution without duplicating completed actions.',
    inputs: ['Last successful Agent Run timestamp', 'Current company date'],
    outputs: ['Catch-up run trigger when a day was missed'],
  },
  'l3-single-lock': {
    id: 'l3-single-lock',
    title: 'Single Worker Lock',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Acquires an exclusive lock so only one agent worker processes a cycle run at a time, preventing race conditions.',
    inputs: ['Run start request', 'Database lock state'],
    outputs: ['Exclusive execution lease or safe skip if locked'],
  },
  'l3-separate-worker': {
    id: 'l3-separate-worker',
    title: 'Separate Agent Worker',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Isolates daily orchestration execution from the FastAPI web process so UI requests stay fast and non-blocking.',
    inputs: ['Acquired worker lock', 'Cycle configuration'],
    outputs: ['Pipeline execution across Observe → Reason → Act → Log'],
  },
  'l3-observe': {
    id: 'l3-observe',
    title: 'OBSERVE',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Reads current review statuses from PMS, org mappings from HRIS, rule configs, and prior action history from the DB.',
    inputs: ['PMS Adapter status feed', 'HRIS Adapter mappings', 'DB Action Logs & Rules'],
    outputs: ['Unified snapshot of active employees & prior history'],
  },
  'l3-reason': {
    id: 'l3-reason',
    title: 'REASON',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Normalizes assessment statuses, calculates calendar days left until due date, identifies pending persons, and prioritizes overdue reviews.',
    inputs: ['Observed employee snapshots', 'Current cycle date & due dates'],
    outputs: ['Normalized pending targets & daysLeft metrics'],
  },
  'l3-rules-engine': {
    id: 'l3-rules-engine',
    title: 'Configurable Rules Engine • No LLM',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Evaluates deterministic policy thresholds (Wait, Gentle, Second, Important, Escalate, File, Show HR, Do Not Repeat) without LLM unpredictability.',
    inputs: ['Reasoned daysLeft, pending roles, validation status, idempotency & retry counts'],
    outputs: ['Deterministic action decisions with explicit audit reasons'],
  },
  'l3-act': {
    id: 'l3-act',
    title: 'ACT (Dispatcher)',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Routes each approved decision exclusively to the single Action Service required in Layer 4 after intent logging.',
    inputs: ['Approved decisions from Rules Engine', 'Confirmed PENDING intent log'],
    outputs: ['Targeted dispatch to Notification, Escalation, or HRIS Filing Service'],
  },
  'l3-log': {
    id: 'l3-log',
    title: 'LOG',
    layer: 'Layer 3 • Agent Orchestration Layer',
    purpose:
      'Records the full Agent Run summary, counts, and append-only audit trail into the Shared Agent Database.',
    inputs: ['Action execution results', 'Skipped/duplicate counts'],
    outputs: ['Agent Runs summary row', 'Append-only Audit Log entries'],
  },
  'l4-write-action-log': {
    id: 'l4-write-action-log',
    title: 'Write Action Log',
    layer: 'Layer 4 • Action & Business Services Layer',
    purpose:
      'Persists a PENDING intent record with a deterministic idempotency key before acting, then updates it to SUCCESS or FAILED.',
    inputs: ['Cycle • Employee • Stage idempotency key', 'Execution outcome'],
    outputs: ['Idempotent Action Log record', 'Retry failure counters'],
  },
  'l4-notification-service': {
    id: 'l4-notification-service',
    title: 'Notification Service',
    layer: 'Layer 4 • Action & Business Services Layer',
    purpose:
      'Builds stage-specific reminder emails addressed strictly to the pending person(s) and stops once assessments are completed.',
    inputs: ['Pending target (Employee or Manager)', 'Reminder stage (Gentle/Second/Important)'],
    outputs: ['Formatted reminder payload to Email Adapter', 'Reminder DB record'],
  },
  'l4-escalation-service': {
    id: 'l4-escalation-service',
    title: 'Escalation Service',
    layer: 'Layer 4 • Action & Business Services Layer',
    purpose:
      'Notifies the assigned HRBP once when a review passes its due date while pending, including overdue days and reminder history.',
    inputs: ['Overdue employee record', 'Assigned HRBP mapping & reminder history'],
    outputs: ['HRBP escalation notification', 'Open Escalation DB record (closed on completion)'],
  },
  'l4-hris-filing-service': {
    id: 'l4-hris-filing-service',
    title: 'HRIS Filing Service',
    layer: 'Layer 4 • Action & Business Services Layer',
    purpose:
      'Files completed reviews to HRIS only when both Self and Manager assessments are done, marking late completions and preventing duplicates.',
    inputs: ['Completed review record', 'Idempotency check'],
    outputs: ['Simulated HRIS Record ID', 'HRIS Filing DB record'],
  },
  'l4-metrics-kpi-service': {
    id: 'l4-metrics-kpi-service',
    title: 'Metrics & KPI Service',
    layer: 'Layer 4 • Action & Business Services Layer',
    purpose:
      'Aggregates On-Time %, average Cycle Time, action counts, and Error Rate from historical and live run records.',
    inputs: ['Reviews, HRIS Filings, and Action Logs'],
    outputs: ['Updated Dashboard KPI metrics'],
  },
  'l5-pms-adapter': {
    id: 'l5-pms-adapter',
    title: 'PMS Adapter',
    layer: 'Layer 5 • Integration & Adapter Layer',
    purpose:
      'Safely reads review schedules and assessment statuses from PMS with timeout/retry guards and normalizes statuses.',
    inputs: ['PMS (Mock) read-only schedule & status payload'],
    outputs: ['Normalized Self/Manager status & due dates'],
  },
  'l5-hris-adapter': {
    id: 'l5-hris-adapter',
    title: 'HRIS Adapter',
    layer: 'Layer 5 • Integration & Adapter Layer',
    purpose:
      'Reads Employee/Manager/HRBP org mappings and validates/writes completed review filings back to HRIS.',
    inputs: ['HRIS employee hierarchy', 'Validated completed review filing'],
    outputs: ['Verified HRIS Record ID', 'Org mapping data'],
  },
  'l5-email-adapter': {
    id: 'l5-email-adapter',
    title: 'Email Adapter',
    layer: 'Layer 5 • Integration & Adapter Layer',
    purpose:
      'Delivers reminder and escalation emails safely using mock-first testing before SMTP dispatch.',
    inputs: ['Notification or Escalation email payload'],
    outputs: ['SMTP delivery status (SUCCESS or FAILED)'],
  },
  'l5-exception-queue': {
    id: 'l5-exception-queue',
    title: 'Exception Queue',
    layer: 'Layer 5 • Integration & Adapter Layer',
    purpose:
      'Captures missing/invalid contact mappings and actions that failed 3 consecutive retries so HR can resolve them manually.',
    inputs: ['Validation failures', 'Actions reaching 3 consecutive failures'],
    outputs: ['HR Exception alerts surfaced in dashboard & queue'],
  },
  'layer-6': {
    id: 'layer-6',
    title: 'Shared Agent Database (PostgreSQL)',
    layer: 'Layer 6 • Data & State Layer',
    purpose:
      'Stores all operational state across 8 tables, workflow retry state, rule settings, and append-only audit logs without storing appraisal text.',
    inputs: ['Read/Write queries from FastAPI, Orchestrator, Services, and Adapters'],
    outputs: ['Durable state snapshots, audit trail, and dashboard metrics'],
  },
  'l7-pms-mock': {
    id: 'l7-pms-mock',
    title: 'PMS (Mock)',
    layer: 'Layer 7 • External Systems Layer',
    purpose:
      'External Performance Management System providing read-only review schedules, due dates, and self/manager completion statuses.',
    inputs: ['Read-only status queries from PMS Adapter'],
    outputs: ['Due dates, Self status, Manager status (READ ONLY)'],
  },
  'l7-hris-simulated': {
    id: 'l7-hris-simulated',
    title: 'HRIS (Simulated)',
    layer: 'Layer 7 • External Systems Layer',
    purpose:
      'External Human Resource Information System holding employee/manager/HRBP mappings and storing finalized filed review records.',
    inputs: ['Org lookup queries', 'Completed review filing writes'],
    outputs: ['Employee/Manager/HRBP mappings & generated HRIS Record IDs'],
  },
  'l7-email-smtp': {
    id: 'l7-email-smtp',
    title: 'Email (SMTP)',
    layer: 'Layer 7 • External Systems Layer',
    purpose:
      'Outbound SMTP mail server delivering reminder and escalation emails to employees, managers, and assigned HRBPs.',
    inputs: ['Outbound email messages from Email Adapter'],
    outputs: ['Send-only delivery confirmation or transient error'],
  },
};
