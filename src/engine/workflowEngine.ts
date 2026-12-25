import {
  HISTORICAL_KPIS,
  SAMPLE_CYCLE_ID,
  SAMPLE_EMPLOYEES,
  SCENARIO_DEFINITIONS,
} from '../data/architectureData';
import {
  evaluateEmployeeReview,
  getReminderStageLabel,
  identifyPendingTargets,
} from './decisionRules';
import type {
  ActionLogEntry,
  ActivityFeedItem,
  AgentDecision,
  AgentRunSummary,
  AuditLogEntry,
  EmployeeReviewRecord,
  EscalationRecord,
  ExceptionQueueItem,
  HrisFilingRecord,
  KpiMetrics,
  ReminderRecord,
  ReminderStage,
  ScenarioId,
  WorkflowEngineState,
} from './types';

export function formatShortDate(isoDate: string): string {
  const [, m, d] = isoDate.split('-').map(Number);
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${d} ${months[(m - 1) % 12] ?? ''}`.trim();
}

function cloneEmployees(
  overrides?: Record<string, Partial<EmployeeReviewRecord>>,
): EmployeeReviewRecord[] {
  return SAMPLE_EMPLOYEES.map((emp) => {
    const patch = overrides?.[emp.id];
    return {
      ...emp,
      ...patch,
      reminderHistory: patch?.reminderHistory
        ? [...patch.reminderHistory]
        : [...emp.reminderHistory],
    };
  });
}

function computeKpis(
  employees: EmployeeReviewRecord[],
  actionLogs: ActionLogEntry[],
): KpiMetrics {
  const totalActions = actionLogs.length;
  if (totalActions === 0) {
    return { ...HISTORICAL_KPIS };
  }

  const failedCount = actionLogs.filter((a) => a.status === 'FAILED').length;
  const errorRatePct = Number(
    ((failedCount / totalActions) * 100).toFixed(1),
  );

  const filedEmployees = employees.filter((e) => e.hrisRecordId !== null);
  const onTimeFiled = filedEmployees.filter((e) => !e.filedLate).length;
  const onTimePct =
    filedEmployees.length > 0
      ? Math.round(
          (onTimeFiled / employees.length) * 100 +
            ((employees.length - filedEmployees.length) / employees.length) *
              HISTORICAL_KPIS.onTimePct,
        )
      : HISTORICAL_KPIS.onTimePct;

  return {
    onTimePct: Math.min(100, Math.max(0, onTimePct)),
    cycleTimeDays: HISTORICAL_KPIS.cycleTimeDays,
    errorRatePct,
  };
}

export function createScenarioState(
  scenarioId: ScenarioId = 'full-story',
): WorkflowEngineState {
  const scenario =
    SCENARIO_DEFINITIONS.find((s) => s.id === scenarioId) ??
    SCENARIO_DEFINITIONS[0];

  const employees = cloneEmployees(scenario.employeeOverrides);
  const currentDate = scenario.runDates[0] ?? '2026-06-25';

  return {
    scenarioId: scenario.id,
    cycleId: SAMPLE_CYCLE_ID,
    runNumber: 0,
    currentDateIndex: 0,
    runDates: [...scenario.runDates],
    currentDate,
    employees,
    selectedEmployeeId: employees[0].id,
    kpis: { ...HISTORICAL_KPIS },
    actionLogs: scenario.preSeededActions ? [...scenario.preSeededActions] : [],
    reminders: [],
    escalations: [],
    hrisFilings: [],
    exceptions: [],
    auditLogs: [],
    agentRuns: [],
    activityFeed: [
      {
        id: 'feed-init',
        title: `${formatShortDate(currentDate)} – Ready`,
        detail: `${scenario.label}: Click "Run now" to execute agent cycle`,
        severity: 'info',
        date: currentDate,
      },
    ],
    failureCounts: {},
    simulatedFailureEmployeeId: scenario.simulatedFailureEmployeeId ?? null,
    simulatedMaxFails: scenario.simulatedMaxFails ?? 0,
    nextHrisSeq: 1,
    agentPaused: false,
    lastRunDecisions: [],
  };
}

function generateHrisRecordId(seq: number, date: string): string {
  const year = date.slice(0, 4) || '2026';
  return `HRIS-${year}-${String(seq).padStart(3, '0')}`;
}

/**
 * Executes one complete daily orchestration cycle:
 * Scheduler -> Observe -> Reason -> Decide -> Write Intent Log -> Act -> Update Result -> Log
 */
export function runAgentCycle(
  prevState: WorkflowEngineState,
  overrideDate?: string,
): WorkflowEngineState {
  if (prevState.agentPaused) {
    const feedItem: ActivityFeedItem = {
      id: `feed-paused-${Date.now()}-${prevState.runNumber}`,
      title: `${formatShortDate(prevState.currentDate)} – Agent Paused`,
      detail: 'Cycle skipped because HR Controls paused the agent',
      severity: 'warning',
      date: prevState.currentDate,
    };
    return {
      ...prevState,
      activityFeed: [feedItem, ...prevState.activityFeed],
    };
  }

  const nextRunNumber = prevState.runNumber + 1;
  const runDate =
    overrideDate ??
    prevState.runDates[
      Math.min(prevState.currentDateIndex, prevState.runDates.length - 1)
    ] ??
    prevState.currentDate;
  const shortDate = formatShortDate(runDate);
  const runId = `RUN-${String(nextRunNumber).padStart(3, '0')}`;

  // Work on immutable copies
  const employees = prevState.employees.map((e) => ({
    ...e,
    reminderHistory: [...e.reminderHistory],
  }));
  const actionLogs = [...prevState.actionLogs];
  const reminders: ReminderRecord[] = [...prevState.reminders];
  const escalations: EscalationRecord[] = [...prevState.escalations];
  const hrisFilings: HrisFilingRecord[] = [...prevState.hrisFilings];
  const exceptions: ExceptionQueueItem[] = [...prevState.exceptions];
  const auditLogs: AuditLogEntry[] = [...prevState.auditLogs];
  const failureCounts: Record<string, number> = { ...prevState.failureCounts };
  const newFeedItems: ActivityFeedItem[] = [];
  const allDecisions: AgentDecision[] = [];

  let nextHrisSeq = prevState.nextHrisSeq;
  let remindedCount = 0;
  let escalatedCount = 0;
  let filedCount = 0;
  let failedCount = 0;
  let duplicatesPrevented = 0;
  let exceptionsFlagged = 0;

  for (const employee of employees) {
    const decisions = evaluateEmployeeReview({
      employee,
      currentDate: runDate,
      cycleId: prevState.cycleId,
      actionLogs,
      failureCounts,
    });

    for (const decision of decisions) {
      allDecisions.push(decision);

      if (decision.type === 'NO_OP_ALREADY_DONE') {
        duplicatesPrevented += 1;
        auditLogs.push({
          id: `audit-${runId}-${auditLogs.length + 1}`,
          runId,
          who: 'Agent Worker',
          what: `Skipped duplicate (${decision.stage}) for ${employee.name}`,
          when: runDate,
          result: 'SKIPPED',
          why: decision.reason,
        });
        continue;
      }

      if (decision.type === 'WAIT' || decision.type === 'SKIP_PAUSED') {
        auditLogs.push({
          id: `audit-${runId}-${auditLogs.length + 1}`,
          runId,
          who: 'Agent Worker',
          what: `Evaluated ${employee.name}`,
          when: runDate,
          result: 'SKIPPED',
          why: decision.reason,
        });
        continue;
      }

      if (decision.type === 'SHOW_HR_MISSING_DETAILS') {
        exceptionsFlagged += 1;
        const alreadyQueued = exceptions.some(
          (ex) =>
            ex.employeeId === employee.id &&
            ex.category === 'MISSING_DETAILS' &&
            !ex.resolved,
        );
        if (!alreadyQueued) {
          exceptions.push({
            id: `exc-${runId}-${exceptions.length + 1}`,
            employeeId: employee.id,
            employeeName: employee.name,
            category: 'MISSING_DETAILS',
            message: decision.reason,
            date: runDate,
            resolved: false,
          });
        }
        newFeedItems.push({
          id: `feed-${runId}-${newFeedItems.length + 1}`,
          title: `${shortDate} – Missing Details: ${employee.name}`,
          detail: decision.reason,
          severity: 'warning',
          date: runDate,
        });
        auditLogs.push({
          id: `audit-${runId}-${auditLogs.length + 1}`,
          runId,
          who: 'Agent Worker',
          what: `Exception queued for ${employee.name}`,
          when: runDate,
          result: 'SHOW_HR',
          why: decision.reason,
        });
        continue;
      }

      if (decision.type === 'SHOW_HR_MAX_RETRIES') {
        exceptionsFlagged += 1;
        const alreadyQueued = exceptions.some(
          (ex) =>
            ex.employeeId === employee.id &&
            ex.category === 'MAX_RETRIES_EXCEEDED' &&
            !ex.resolved,
        );
        if (!alreadyQueued) {
          exceptions.push({
            id: `exc-${runId}-${exceptions.length + 1}`,
            employeeId: employee.id,
            employeeName: employee.name,
            category: 'MAX_RETRIES_EXCEEDED',
            message: decision.reason,
            date: runDate,
            resolved: false,
          });
        }
        newFeedItems.push({
          id: `feed-${runId}-${newFeedItems.length + 1}`,
          title: `${shortDate} – Show HR (3 Failures): ${employee.name}`,
          detail: decision.reason,
          severity: 'error',
          date: runDate,
        });
        auditLogs.push({
          id: `audit-${runId}-${auditLogs.length + 1}`,
          runId,
          who: 'Agent Worker',
          what: `Escalated to HR after 3 failures (${employee.name})`,
          when: runDate,
          result: 'SHOW_HR',
          why: decision.reason,
        });
        continue;
      }

      // Executable actions: SEND_REMINDER, ESCALATE_HRBP, FILE_HRIS
      if (!decision.idempotencyKey) continue;

      const actionCategory: ActionLogEntry['actionType'] =
        decision.type === 'SEND_REMINDER'
          ? 'REMINDER'
          : decision.type === 'ESCALATE_HRBP'
            ? 'ESCALATION'
            : 'HRIS_FILING';

      // Duplicate safety guard at execution boundary
      const alreadySucceeded = actionLogs.some(
        (log) =>
          log.idempotencyKey === decision.idempotencyKey &&
          log.status === 'SUCCESS',
      );
      if (alreadySucceeded) {
        duplicatesPrevented += 1;
        continue;
      }

      // Step 1: Write Action Intent Log BEFORE execution (status = 'PENDING')
      const intentLog: ActionLogEntry = {
        id: `act-${runId}-${actionLogs.length + 1}`,
        runId,
        cycleId: prevState.cycleId,
        employeeId: employee.id,
        employeeName: employee.name,
        actionType: actionCategory,
        stage: decision.stage,
        recipientRole: decision.recipientRole,
        idempotencyKey: decision.idempotencyKey,
        status: 'PENDING',
        attempt: decision.attempt ?? 1,
        date: runDate,
        reason: decision.reason,
      };
      actionLogs.push(intentLog);

      // Step 2: Check simulated adapter failure (for Failure & Retry scenario)
      const currentFails = failureCounts[decision.idempotencyKey] ?? 0;
      const shouldSimulateFailure =
        prevState.simulatedFailureEmployeeId === employee.id &&
        currentFails < prevState.simulatedMaxFails;

      if (shouldSimulateFailure) {
        const updatedFailCount = currentFails + 1;
        failureCounts[decision.idempotencyKey] = updatedFailCount;
        failedCount += 1;

        // Update intent log in-place to FAILED
        intentLog.status = 'FAILED';
        intentLog.errorMessage = `Simulated adapter timeout (attempt ${updatedFailCount}/3)`;

        if (updatedFailCount >= 3) {
          exceptionsFlagged += 1;
          exceptions.push({
            id: `exc-${runId}-${exceptions.length + 1}`,
            employeeId: employee.id,
            employeeName: employee.name,
            category: 'MAX_RETRIES_EXCEEDED',
            message: `${actionCategory} failed 3 times for ${employee.name} → Show HR`,
            date: runDate,
            resolved: false,
          });
          newFeedItems.push({
            id: `feed-${runId}-${newFeedItems.length + 1}`,
            title: `${shortDate} – Failed 3x → Show HR`,
            detail: `${employee.name}: ${actionCategory} reached 3 failures; manual HR intervention required`,
            severity: 'error',
            date: runDate,
          });
        } else {
          newFeedItems.push({
            id: `feed-${runId}-${newFeedItems.length + 1}`,
            title: `${shortDate} – Action failed (Retry ${updatedFailCount}/3)`,
            detail: `${employee.name}: ${actionCategory} will retry next run`,
            severity: 'error',
            date: runDate,
          });
        }

        auditLogs.push({
          id: `audit-${runId}-${auditLogs.length + 1}`,
          runId,
          who: 'Action Service',
          what: `${actionCategory} attempt #${updatedFailCount} for ${employee.name}`,
          when: runDate,
          result: 'FAILED',
          why: intentLog.errorMessage,
        });
        continue;
      }

      // Step 3: Execute Action & Update Intent Log to SUCCESS
      intentLog.status = 'SUCCESS';

      if (decision.type === 'SEND_REMINDER') {
        const stage = decision.stage as ReminderStage;
        const stageLabel = getReminderStageLabel(stage);
        const role = decision.recipientRole as 'Employee' | 'Manager';
        remindedCount += 1;

        reminders.push({
          id: `rem-${runId}-${reminders.length + 1}`,
          cycleId: prevState.cycleId,
          employeeId: employee.id,
          employeeName: employee.name,
          recipientRole: role,
          recipientName: decision.recipientName,
          recipientEmail: decision.recipientEmail,
          stage,
          sentDate: runDate,
          idempotencyKey: decision.idempotencyKey,
        });

        employee.reminderHistory.push({
          stage,
          recipientRole: role,
          recipientName: decision.recipientName,
          date: runDate,
          label: `${shortDate} – ${stageLabel} (${role}: ${decision.recipientName})`,
        });

        newFeedItems.push({
          id: `feed-${runId}-${newFeedItems.length + 1}`,
          title: `${shortDate} – ${stageLabel}`,
          detail: `Reminder sent to ${employee.name}'s ${role.toLowerCase()} (${decision.recipientName})`,
          severity: 'info',
          date: runDate,
        });

        auditLogs.push({
          id: `audit-${runId}-${auditLogs.length + 1}`,
          runId,
          who: 'Notification Service',
          what: `Sent ${stageLabel} reminder to ${decision.recipientName} (${role})`,
          when: runDate,
          result: 'SUCCESS',
          why: decision.reason,
        });
      } else if (decision.type === 'ESCALATE_HRBP') {
        escalatedCount += 1;
        employee.escalated = true;
        employee.escalatedDate = runDate;

        const pendingTargets = identifyPendingTargets(employee)
          .map((t) => `${t.role}: ${t.name}`)
          .join(', ');

        escalations.push({
          id: `esc-rec-${runId}-${escalations.length + 1}`,
          cycleId: prevState.cycleId,
          employeeId: employee.id,
          employeeName: employee.name,
          hrbpName: employee.hrbpName,
          hrbpEmail: employee.hrbpEmail,
          dueDate: employee.dueDate,
          overdueDays: decision.overdueDays ?? 1,
          pendingPerson: pendingTargets,
          managerName: employee.managerName,
          status: 'OPEN',
          createdDate: runDate,
          idempotencyKey: decision.idempotencyKey,
        });

        employee.reminderHistory.push({
          stage: 'IMPORTANT',
          recipientRole: 'Manager',
          recipientName: employee.hrbpName,
          date: runDate,
          label: `${shortDate} – Escalated to ${employee.hrbpName} (${decision.overdueDays ?? 1}d overdue)`,
        });

        newFeedItems.push({
          id: `feed-${runId}-${newFeedItems.length + 1}`,
          title: `${shortDate} – Overdue ${decision.overdueDays ?? 1} day(s)`,
          detail: `Escalated: ${employee.name}'s review to ${employee.hrbpName}`,
          severity: 'warning',
          date: runDate,
        });

        auditLogs.push({
          id: `audit-${runId}-${auditLogs.length + 1}`,
          runId,
          who: 'Escalation Service',
          what: `Escalated ${employee.name} to ${employee.hrbpName}`,
          when: runDate,
          result: 'SUCCESS',
          why: decision.reason,
        });
      } else if (decision.type === 'FILE_HRIS') {
        filedCount += 1;
        const recordId = generateHrisRecordId(nextHrisSeq, runDate);
        nextHrisSeq += 1;

        employee.hrisRecordId = recordId;
        employee.filedLate = Boolean(decision.isLate);
        employee.completedDate = employee.completedDate ?? runDate;

        // Close any open escalations if review completed
        for (const esc of escalations) {
          if (esc.employeeId === employee.id && esc.status === 'OPEN') {
            esc.status = 'CLOSED';
          }
        }

        hrisFilings.push({
          id: `filing-${runId}-${hrisFilings.length + 1}`,
          recordId,
          cycleId: prevState.cycleId,
          employeeId: employee.id,
          employeeName: employee.name,
          filedDate: runDate,
          filedLate: employee.filedLate,
          idempotencyKey: decision.idempotencyKey,
        });

        newFeedItems.push({
          id: `feed-${runId}-${newFeedItems.length + 1}`,
          title: `${shortDate} – Filed${employee.filedLate ? ' (Late)' : ''}: ${employee.name}`,
          detail: `Review filed to HRIS (${recordId})`,
          severity: 'success',
          date: runDate,
        });

        auditLogs.push({
          id: `audit-${runId}-${auditLogs.length + 1}`,
          runId,
          who: 'HRIS Filing Service',
          what: `Filed ${employee.name} → ${recordId}${employee.filedLate ? ' (Late)' : ''}`,
          when: runDate,
          result: 'SUCCESS',
          why: decision.reason,
        });
      }
    }
  }

  if (newFeedItems.length === 0 && duplicatesPrevented > 0) {
    newFeedItems.push({
      id: `feed-${runId}-dedup`,
      title: `${shortDate} – Duplicate Run Prevented`,
      detail: `0 actions executed • ${duplicatesPrevented} duplicate(s) blocked by idempotency keys`,
      severity: 'info',
      date: runDate,
    });
  }

  const runSummary: AgentRunSummary = {
    runId,
    runNumber: nextRunNumber,
    date: runDate,
    checked: employees.length,
    reminded: remindedCount,
    escalated: escalatedCount,
    filed: filedCount,
    failed: failedCount,
    duplicatesPrevented,
    exceptionsFlagged,
  };

  const nextDateIndex = Math.min(
    prevState.currentDateIndex + 1,
    prevState.runDates.length - 1,
  );
  const nextDate = prevState.runDates[nextDateIndex] ?? runDate;

  return {
    ...prevState,
    runNumber: nextRunNumber,
    currentDateIndex: nextDateIndex,
    currentDate: nextDate,
    employees,
    kpis: computeKpis(employees, actionLogs),
    actionLogs,
    reminders,
    escalations,
    hrisFilings,
    exceptions,
    auditLogs,
    agentRuns: [runSummary, ...prevState.agentRuns],
    activityFeed: [...newFeedItems, ...prevState.activityFeed].slice(0, 12),
    failureCounts,
    nextHrisSeq,
    lastRunDecisions: allDecisions,
  };
}

export function toggleAgentPaused(
  state: WorkflowEngineState,
  paused: boolean,
): WorkflowEngineState {
  const shortDate = formatShortDate(state.currentDate);
  const feedItem: ActivityFeedItem = {
    id: `feed-ctrl-${Date.now()}`,
    title: `${shortDate} – HR Controls: ${paused ? 'Paused' : 'Resumed'}`,
    detail: paused
      ? 'HR paused automated agent runs'
      : 'HR resumed automated agent runs',
    severity: 'info',
    date: state.currentDate,
  };
  return {
    ...state,
    agentPaused: paused,
    activityFeed: [feedItem, ...state.activityFeed].slice(0, 12),
  };
}

/**
 * HR Control: Corrects missing/invalid contact details for any employees with missing details.
 */
export function hrCorrectMissingDetails(
  state: WorkflowEngineState,
): WorkflowEngineState {
  const defaults: Record<string, { email: string; managerEmail: string }> = {
    'emp-aarav': {
      email: 'aarav.mehta@company.com',
      managerEmail: 'priya.sharma@company.com',
    },
    'emp-sara': {
      email: 'sara.khan@company.com',
      managerEmail: 'rohan.verma@company.com',
    },
    'emp-david': {
      email: 'david.lee@company.com',
      managerEmail: 'meena.nair@company.com',
    },
  };

  const employees = state.employees.map((emp) => {
    const fixed = defaults[emp.id];
    if (!fixed) return emp;
    return {
      ...emp,
      email: fixed.email,
      managerEmail: fixed.managerEmail,
      hrbpEmail: emp.hrbpEmail || 'hrbp@company.com',
    };
  });

  const exceptions = state.exceptions.map((ex) =>
    ex.category === 'MISSING_DETAILS' ? { ...ex, resolved: true } : ex,
  );

  const feedItem: ActivityFeedItem = {
    id: `feed-correct-${Date.now()}`,
    title: `${formatShortDate(state.currentDate)} – HR Corrected Details`,
    detail: 'Contact & manager mappings restored; ready for next run',
    severity: 'success',
    date: state.currentDate,
  };

  return {
    ...state,
    employees,
    exceptions,
    activityFeed: [feedItem, ...state.activityFeed].slice(0, 12),
  };
}

/**
 * HR Control: Clears simulated adapter failure & retry blocks so failed actions can be retried.
 */
export function hrRetryFailedActions(
  state: WorkflowEngineState,
): WorkflowEngineState {
  const clearedCounts: Record<string, number> = {};
  for (const [key, count] of Object.entries(state.failureCounts)) {
    clearedCounts[key] = count >= 3 ? 0 : count;
  }

  const exceptions = state.exceptions.map((ex) =>
    ex.category === 'MAX_RETRIES_EXCEEDED' ? { ...ex, resolved: true } : ex,
  );

  const nextState: WorkflowEngineState = {
    ...state,
    failureCounts: clearedCounts,
    simulatedFailureEmployeeId: null,
    simulatedMaxFails: 0,
    exceptions,
  };

  return runAgentCycle(nextState);
}
