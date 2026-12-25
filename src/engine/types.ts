export type AssessmentStatus = 'Done' | 'Pending';

export type ReminderStage = 'GENTLE' | 'SECOND' | 'IMPORTANT';

export type RecipientRole = 'Employee' | 'Manager' | 'HRBP' | 'SYSTEM';

export type DecisionActionType =
  | 'WAIT'
  | 'SEND_REMINDER'
  | 'ESCALATE_HRBP'
  | 'FILE_HRIS'
  | 'SHOW_HR_MISSING_DETAILS'
  | 'SHOW_HR_MAX_RETRIES'
  | 'NO_OP_ALREADY_DONE'
  | 'SKIP_PAUSED';

export type ScenarioId =
  | 'full-story'
  | 'reminder'
  | 'escalation'
  | 'hris-filing'
  | 'missing-details'
  | 'failure-retry'
  | 'duplicate-run';

export interface ReminderHistoryEntry {
  stage: ReminderStage;
  recipientRole: 'Employee' | 'Manager';
  recipientName: string;
  date: string;
  label: string;
}

export interface EmployeeReviewRecord {
  id: string;
  name: string;
  initials: string;
  email: string;
  managerName: string;
  managerEmail: string;
  hrbpName: string;
  hrbpEmail: string;
  assignedHrbp: boolean;
  dueDate: string; // YYYY-MM-DD
  dueDisplay: string;
  selfStatus: AssessmentStatus;
  managerStatus: AssessmentStatus;
  completedDate: string | null; // YYYY-MM-DD
  hrisRecordId: string | null;
  filedLate: boolean;
  escalated: boolean;
  escalatedDate: string | null;
  paused: boolean;
  reminderHistory: ReminderHistoryEntry[];
}

export interface PendingTarget {
  role: 'Employee' | 'Manager';
  name: string;
  email: string;
}

export interface AgentDecision {
  employeeId: string;
  employeeName: string;
  type: DecisionActionType;
  stage: ReminderStage | 'OVERDUE' | 'COMPLETE' | 'WAIT' | 'NONE';
  recipientRole: RecipientRole;
  recipientName: string;
  recipientEmail: string;
  idempotencyKey: string | null;
  daysLeft: number;
  isLate?: boolean;
  overdueDays?: number;
  attempt?: number;
  failureCount?: number;
  reason: string;
}

export type ActionExecutionStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface ActionLogEntry {
  id: string;
  runId: string;
  cycleId: string;
  employeeId: string;
  employeeName: string;
  actionType: 'REMINDER' | 'ESCALATION' | 'HRIS_FILING';
  stage: string;
  recipientRole: RecipientRole;
  idempotencyKey: string;
  status: ActionExecutionStatus;
  attempt: number;
  date: string;
  reason: string;
  errorMessage?: string;
}

export interface ReminderRecord {
  id: string;
  cycleId: string;
  employeeId: string;
  employeeName: string;
  recipientRole: 'Employee' | 'Manager';
  recipientName: string;
  recipientEmail: string;
  stage: ReminderStage;
  sentDate: string;
  idempotencyKey: string;
}

export interface EscalationRecord {
  id: string;
  cycleId: string;
  employeeId: string;
  employeeName: string;
  hrbpName: string;
  hrbpEmail: string;
  dueDate: string;
  overdueDays: number;
  pendingPerson: string;
  managerName: string;
  status: 'OPEN' | 'CLOSED';
  createdDate: string;
  idempotencyKey: string;
}

export interface HrisFilingRecord {
  id: string;
  recordId: string;
  cycleId: string;
  employeeId: string;
  employeeName: string;
  filedDate: string;
  filedLate: boolean;
  idempotencyKey: string;
}

export interface ExceptionQueueItem {
  id: string;
  employeeId: string;
  employeeName: string;
  category: 'MISSING_DETAILS' | 'MAX_RETRIES_EXCEEDED';
  message: string;
  date: string;
  resolved: boolean;
}

export interface AuditLogEntry {
  id: string;
  runId: string;
  who: string;
  what: string;
  when: string;
  result: 'SUCCESS' | 'FAILED' | 'SKIPPED' | 'SHOW_HR';
  why: string;
}

export interface AgentRunSummary {
  runId: string;
  runNumber: number;
  date: string;
  checked: number;
  reminded: number;
  escalated: number;
  filed: number;
  failed: number;
  duplicatesPrevented: number;
  exceptionsFlagged: number;
}

export interface ActivityFeedItem {
  id: string;
  title: string;
  detail: string;
  severity: 'info' | 'warning' | 'success' | 'error';
  date: string;
}

export interface KpiMetrics {
  onTimePct: number;
  cycleTimeDays: number;
  errorRatePct: number;
}

export interface ScenarioDefinition {
  id: ScenarioId;
  label: string;
  shortLabel: string;
  description: string;
  runDates: string[];
  /** Optional simulated failure rule for Failure & Retry scenario */
  simulatedFailureEmployeeId?: string | null;
  /** Optional failure threshold (if set, fails first N attempts before allowing recovery) */
  simulatedMaxFails?: number;
  /** Optional override for employee initial snapshots in this scenario */
  employeeOverrides?: Record<string, Partial<EmployeeReviewRecord>>;
  /** Optional pre-seeded reminder history or completions before run 1 */
  preSeededActions?: ActionLogEntry[];
}

export interface WorkflowEngineState {
  scenarioId: ScenarioId;
  cycleId: string;
  runNumber: number;
  currentDateIndex: number;
  runDates: string[];
  currentDate: string;
  employees: EmployeeReviewRecord[];
  selectedEmployeeId: string;
  kpis: KpiMetrics;
  actionLogs: ActionLogEntry[];
  reminders: ReminderRecord[];
  escalations: EscalationRecord[];
  hrisFilings: HrisFilingRecord[];
  exceptions: ExceptionQueueItem[];
  auditLogs: AuditLogEntry[];
  agentRuns: AgentRunSummary[];
  activityFeed: ActivityFeedItem[];
  /** Maps idempotencyKey -> consecutive failure count */
  failureCounts: Record<string, number>;
  /** Controls simulated adapter failure for Failure & Retry scenario */
  simulatedFailureEmployeeId: string | null;
  simulatedMaxFails: number;
  nextHrisSeq: number;
  agentPaused: boolean;
  lastRunDecisions: AgentDecision[];
}
