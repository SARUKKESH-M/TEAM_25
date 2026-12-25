import type {
  EmployeeReviewRecord,
  KpiMetrics,
  ScenarioDefinition,
} from '../engine/types';

export interface ApiCard {
  id: string;
  title: string;
  items: string[];
}

export interface ServiceCard {
  id: string;
  title: string;
  items: string[];
}

export interface AdapterCard {
  id: string;
  title: string;
  items: string[];
  variant?: 'default' | 'exception';
}

export interface ExternalSystemCard {
  id: string;
  title: string;
  items: string[];
  accessBadge: string;
}

export interface CrossCuttingItem {
  title: string;
  lines: string[];
}

// ============================================================================
// CENTRAL SAMPLE DATA (ONLY THE 3 SPECIFIED EMPLOYEES & HISTORICAL METRICS)
// ============================================================================

export const SAMPLE_CYCLE_ID = 'CYCLE-2026-Q2';

export const HISTORICAL_KPIS: KpiMetrics = {
  onTimePct: 92,
  cycleTimeDays: 18,
  errorRatePct: 1.2,
};

export const SAMPLE_EMPLOYEES: EmployeeReviewRecord[] = [
  {
    id: 'emp-aarav',
    name: 'Aarav Mehta',
    initials: 'AM',
    email: 'aarav.mehta@company.com',
    managerName: 'Priya Sharma',
    managerEmail: 'priya.sharma@company.com',
    hrbpName: 'Assigned HRBP',
    hrbpEmail: 'hrbp@company.com',
    assignedHrbp: true,
    dueDate: '2026-06-30',
    dueDisplay: '30 Jun',
    selfStatus: 'Done',
    managerStatus: 'Pending',
    completedDate: null,
    hrisRecordId: null,
    filedLate: false,
    escalated: false,
    escalatedDate: null,
    paused: false,
    reminderHistory: [],
  },
  {
    id: 'emp-sara',
    name: 'Sara Khan',
    initials: 'SK',
    email: 'sara.khan@company.com',
    managerName: 'Rohan Verma',
    managerEmail: 'rohan.verma@company.com',
    hrbpName: 'Assigned HRBP',
    hrbpEmail: 'hrbp@company.com',
    assignedHrbp: true,
    dueDate: '2026-06-30',
    dueDisplay: '30 Jun',
    selfStatus: 'Pending',
    managerStatus: 'Done',
    completedDate: null,
    hrisRecordId: null,
    filedLate: false,
    escalated: false,
    escalatedDate: null,
    paused: false,
    reminderHistory: [],
  },
  {
    id: 'emp-david',
    name: 'David Lee',
    initials: 'DL',
    email: 'david.lee@company.com',
    managerName: 'Meena Nair',
    managerEmail: 'meena.nair@company.com',
    hrbpName: 'Assigned HRBP',
    hrbpEmail: 'hrbp@company.com',
    assignedHrbp: false,
    dueDate: '2026-06-28',
    dueDisplay: '28 Jun',
    selfStatus: 'Done',
    managerStatus: 'Done',
    completedDate: '2026-06-28',
    hrisRecordId: null,
    filedLate: false,
    escalated: false,
    escalatedDate: null,
    paused: false,
    reminderHistory: [],
  },
];

export const SCENARIO_DEFINITIONS: ScenarioDefinition[] = [
  {
    id: 'full-story',
    label: '1. Full Story',
    shortLabel: 'Full Story',
    description:
      'End-to-end daily progression from Gentle, Second, and Important reminders + HRIS filing to overdue escalation.',
    runDates: ['2026-06-25', '2026-06-28', '2026-06-29', '2026-07-01'],
  },
  {
    id: 'reminder',
    label: '2. Reminder',
    shortLabel: 'Reminder',
    description:
      'Reminds only the pending person across 4–5 days (Gentle), 2–3 days (Second), and 0–1 day (Important) once per stage.',
    runDates: ['2026-06-25', '2026-06-28', '2026-06-29'],
    employeeOverrides: {
      'emp-david': {
        hrisRecordId: 'HRIS-2026-000',
      },
    },
  },
  {
    id: 'escalation',
    label: '3. Escalation',
    shortLabel: 'Escalation',
    description:
      'Past-due pending reviews escalate once to the assigned HRBP and never duplicate on subsequent runs.',
    runDates: ['2026-07-01', '2026-07-02'],
    employeeOverrides: {
      'emp-david': {
        hrisRecordId: 'HRIS-2026-000',
      },
    },
  },
  {
    id: 'hris-filing',
    label: '4. HRIS Filing',
    shortLabel: 'HRIS Filing',
    description:
      'Files completed reviews to HRIS with a simulated Record ID and marks late completion if filed after due date.',
    runDates: ['2026-06-28', '2026-07-01'],
    employeeOverrides: {
      'emp-sara': {
        selfStatus: 'Done',
        managerStatus: 'Done',
        completedDate: '2026-07-01',
      },
    },
  },
  {
    id: 'missing-details',
    label: '5. Missing Details',
    shortLabel: 'Missing Details',
    description:
      'Missing or invalid email / manager / HRBP details send nothing and surface in the HR Exception Queue.',
    runDates: ['2026-06-25', '2026-06-26'],
    employeeOverrides: {
      'emp-aarav': {
        managerEmail: '',
      },
      'emp-sara': {
        email: 'invalid-email',
      },
    },
  },
  {
    id: 'failure-retry',
    label: '6. Failure and Retry',
    shortLabel: 'Failure & Retry',
    description:
      'Simulates adapter failures, retries on subsequent runs with the same idempotency key, and escalates to HR after 3 failures.',
    runDates: ['2026-06-28', '2026-06-28', '2026-06-28', '2026-06-28'],
    simulatedFailureEmployeeId: 'emp-aarav',
    simulatedMaxFails: 3,
    employeeOverrides: {
      'emp-david': {
        hrisRecordId: 'HRIS-2026-000',
      },
    },
  },
  {
    id: 'duplicate-run',
    label: '7. Duplicate Run',
    shortLabel: 'Duplicate Run',
    description:
      'Re-running the same cycle day prevents duplicate reminders, escalations, and HRIS filings via idempotency keys.',
    runDates: ['2026-06-25', '2026-06-25'],
  },
];

// ============================================================================
// STATIC ARCHITECTURE METADATA
// ============================================================================

export const USER_ROLES = [
  { label: 'HR • Full access', bgClass: 'bg-rose-600 text-white' },
  { label: 'HRBP • Assigned only', bgClass: 'bg-violet-600 text-white' },
  { label: 'Manager • Own team only', bgClass: 'bg-emerald-600 text-white' },
] as const;

export const LAYER_2_CARDS: ApiCard[] = [
  {
    id: 'fastapi',
    title: 'FastAPI',
    items: ['REST API v1', 'Versioned endpoints'],
  },
  {
    id: 'login',
    title: 'Login',
    items: ['JWT', 'Password hashing (bcrypt)'],
  },
  {
    id: 'rbac',
    title: 'RBAC',
    items: ['Role-Based Access Control', 'HR / HRBP / Manager'],
  },
  {
    id: 'validation',
    title: 'Validation',
    items: ['Rate Limiting', 'Input sanitization'],
  },
  {
    id: 'feed-polling',
    title: 'Feed Polling',
    items: ['Activity Feed', 'Auto-refresh UI'],
  },
  {
    id: 'hr-controls',
    title: 'HR Controls',
    items: ['Pause', 'Resume', 'Correct', 'Retry'],
  },
  {
    id: 'health-check',
    title: 'Health Check',
    items: ['GET /health', 'Uptime & readiness'],
  },
];

export const LAYER_3_SCHEDULER_CARDS = [
  { id: 'apscheduler', title: 'APScheduler', subtitle: '8:00 AM – Company Timezone' },
  { id: 'catch-up', title: 'Missed run catch-up', subtitle: null },
  { id: 'single-lock', title: 'Single worker lock', subtitle: null },
  { id: 'separate-worker', title: 'Separate Agent Worker', subtitle: null },
] as const;

export const RULES_ENGINE_ITEMS = [
  'More than 5 days → Wait',
  '4 to 5 days → Gentle reminder',
  '2 to 3 days → Second reminder',
  '0 to 1 day → Important reminder',
  'Each stage → Once only',
  'Overdue → Escalate once to HRBP',
  'Both done → File',
  'Missing or wrong details → Show HR',
  'Already successful → Do not repeat',
] as const;

export const LAYER_4_SERVICES: ServiceCard[] = [
  {
    id: 'write-action-log',
    title: 'Write Action Log',
    items: [
      'With Idempotency Key',
      'Cycle • Employee • Stage',
      'Before Act → then Update Result',
    ],
  },
  {
    id: 'notification-service',
    title: 'Notification Service',
    items: [
      'Email only to pending person',
      'Template by stage',
      'Stops when completed',
    ],
  },
  {
    id: 'escalation-service',
    title: 'Escalation Service',
    items: [
      'To Assigned HRBP',
      'Employee name',
      'Escalation status',
      'Due date • Overdue days',
      'Pending person • Manager',
      'Reminder history',
      'Closed when completed',
    ],
  },
  {
    id: 'hris-filing-service',
    title: 'HRIS Filing Service',
    items: [
      'Only when Both Done',
      'Verify → Get Record ID',
      'No duplicates',
      'Mark Completed (Late if overdue)',
    ],
  },
  {
    id: 'metrics-kpi-service',
    title: 'Metrics & KPI Service',
    items: ['On-Time %', 'Cycle Time', 'Counts', 'Error Rate'],
  },
];

export const LAYER_5_ADAPTERS: AdapterCard[] = [
  {
    id: 'pms-adapter',
    title: 'PMS Adapter',
    items: ['Read Only', 'Normalize Status', 'Timeout • Retry'],
  },
  {
    id: 'hris-adapter',
    title: 'HRIS Adapter',
    items: [
      'Read: Employee, Manager, HRBP',
      'Write: Completed only',
      'Validation',
    ],
  },
  {
    id: 'email-adapter',
    title: 'Email Adapter',
    items: ['Mock first → then SMTP'],
  },
  {
    id: 'exception-queue',
    title: 'Exception Queue',
    items: ['Missing or wrong Email / Manager / HRBP mapping → Show to HR'],
    variant: 'exception',
  },
];

export const POSTGRES_TABLES = [
  'Employees',
  'Review Cycles',
  'Reviews',
  'Reminders',
  'Escalations',
  'HRIS Filings',
  'Action Logs',
  'Agent Runs',
] as const;

export const LAYER_6_METADATA = [
  { title: 'Workflow State', subtitle: 'Next Action • Failure Count' },
  { title: 'Config Rule Settings', subtitle: null },
  {
    title: 'Audit Log',
    subtitle: 'Append-only\nWho • What • When\nResult • Why',
  },
  { title: 'Seed Mock Data', subtitle: 'For demo & testing' },
] as const;

export const LAYER_7_SYSTEMS: ExternalSystemCard[] = [
  {
    id: 'pms-mock',
    title: 'PMS (Mock)',
    items: ['Read Only Schedule', 'Due Dates, Self Status, Manager Status'],
    accessBadge: 'READ ONLY',
  },
  {
    id: 'hris-simulated',
    title: 'HRIS (Simulated)',
    items: ['Read: Employee, Manager, HRBP', 'Write: Filed Reviews'],
    accessBadge: 'READ / WRITE',
  },
  {
    id: 'email-smtp',
    title: 'Email (SMTP)',
    items: ['Send Only', 'To Employee / Manager / HRBP'],
    accessBadge: 'SEND ONLY',
  },
];

export const CROSS_CUTTING_ITEMS: CrossCuttingItem[] = [
  {
    title: 'Failed Action Retry',
    lines: ['Retry next run', 'After 3 failures → Show HR'],
  },
  {
    title: 'Idempotency',
    lines: ['No Duplicates', 'Idempotency key per action'],
  },
  {
    title: 'Structured Logs',
    lines: [
      'Agent Run Summary',
      'Checked • Reminded',
      'Escalated • Filed • Failed',
    ],
  },
  {
    title: 'Docker Compose (Optional)',
    lines: ['Frontend • API', 'Worker • Postgres'],
  },
  {
    title: 'Env Config',
    lines: ['Secrets via env', 'Timezone • SMTP • DB'],
  },
];
