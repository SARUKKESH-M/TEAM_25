import { getReminderStageLabel } from './decisionRules';
import type {
  AgentDecision,
  ReminderStage,
  WorkflowEngineState,
} from './types';

export type ActionColor =
  | 'blue'
  | 'orange'
  | 'green'
  | 'red'
  | 'amber'
  | 'neutral';

export type PacketKind = 'dot' | 'envelope' | 'check' | 'alert';

export interface PacketRoute {
  fromId: string;
  toId: string;
  kind: PacketKind;
}

export interface AnimationFrame {
  id: string;
  runNumber: number;
  runDate: string;
  stageLabel: string;
  caption: string;
  actionColor: ActionColor;
  activeIds: string[];
  activeRuleText: string | null;
  activeDbTables: string[];
  packetRoute: PacketRoute | null;
  successEmployeeIds: string[];
  stateSnapshot: WorkflowEngineState;
}

function mapDecisionToColor(
  decision: AgentDecision,
  runFailedForDecision: boolean,
): ActionColor {
  if (runFailedForDecision) return 'red';
  if (
    decision.type === 'SHOW_HR_MISSING_DETAILS' ||
    decision.type === 'SHOW_HR_MAX_RETRIES'
  ) {
    return 'red';
  }
  if ((decision.attempt ?? 1) > 1) return 'amber';
  switch (decision.type) {
    case 'SEND_REMINDER':
      return 'blue';
    case 'ESCALATE_HRBP':
      return 'orange';
    case 'FILE_HRIS':
      return 'green';
    case 'NO_OP_ALREADY_DONE':
    case 'WAIT':
    case 'SKIP_PAUSED':
      return 'amber';
  }
}

function mapDecisionToRuleText(decision: AgentDecision): string {
  switch (decision.type) {
    case 'WAIT':
      return 'More than 5 days → Wait';
    case 'SEND_REMINDER': {
      const stage = decision.stage as ReminderStage;
      if (stage === 'GENTLE') return '4 to 5 days → Gentle reminder';
      if (stage === 'SECOND') return '2 to 3 days → Second reminder';
      return '0 to 1 day → Important reminder';
    }
    case 'ESCALATE_HRBP':
      return 'Overdue → Escalate once to HRBP';
    case 'FILE_HRIS':
      return 'Both done → File';
    case 'SHOW_HR_MISSING_DETAILS':
      return 'Missing or wrong details → Show HR';
    case 'SHOW_HR_MAX_RETRIES':
      return 'Missing or wrong details → Show HR';
    case 'NO_OP_ALREADY_DONE':
      return 'Already successful → Do not repeat';
    case 'SKIP_PAUSED':
      return 'Already successful → Do not repeat';
  }
}

/**
 * Generates an ordered, deterministic sequence of animation frames for a single
 * completed engine cycle without mutating or re-running business logic.
 */
export function buildRunAnimationFrames(
  prevState: WorkflowEngineState,
  nextState: WorkflowEngineState,
): AnimationFrame[] {
  const frames: AnimationFrame[] = [];
  const runNumber = nextState.runNumber;
  const runDate = nextState.agentRuns[0]?.date ?? prevState.currentDate;
  const decisions = nextState.lastRunDecisions;

  const pushFrame = (
    partial: Omit<AnimationFrame, 'id' | 'runNumber' | 'runDate'>,
  ) => {
    frames.push({
      id: `frame-r${runNumber}-${frames.length + 1}`,
      runNumber,
      runDate,
      ...partial,
    });
  };

  // Steps 1–6: Scheduler → Missed Run Catch-up → Worker Lock → Agent Worker → Observe → Reason
  pushFrame({
    stageLabel: '1. Scheduler',
    caption: `APScheduler triggers daily orchestration cycle for ${runDate} (Run #${runNumber}).`,
    actionColor: 'neutral',
    activeIds: ['l3-apscheduler'],
    activeRuleText: null,
    activeDbTables: [],
    packetRoute: null,
    successEmployeeIds: [],
    stateSnapshot: prevState,
  });

  pushFrame({
    stageLabel: '2. Missed Run Catch-up',
    caption: 'Checking for any missed scheduled runs in company timezone.',
    actionColor: 'neutral',
    activeIds: ['l3-apscheduler', 'l3-catch-up'],
    activeRuleText: null,
    activeDbTables: [],
    packetRoute: { fromId: 'l3-apscheduler', toId: 'l3-catch-up', kind: 'dot' },
    successEmployeeIds: [],
    stateSnapshot: prevState,
  });

  pushFrame({
    stageLabel: '3. Worker Lock',
    caption: 'Acquiring single worker lock to prevent concurrent duplicate execution.',
    actionColor: 'neutral',
    activeIds: ['l3-catch-up', 'l3-single-lock'],
    activeRuleText: null,
    activeDbTables: [],
    packetRoute: { fromId: 'l3-catch-up', toId: 'l3-single-lock', kind: 'dot' },
    successEmployeeIds: [],
    stateSnapshot: prevState,
  });

  pushFrame({
    stageLabel: '4. Agent Worker',
    caption: 'Separate Agent Worker starts pipeline execution.',
    actionColor: 'neutral',
    activeIds: ['l3-single-lock', 'l3-separate-worker'],
    activeRuleText: null,
    activeDbTables: [],
    packetRoute: {
      fromId: 'l3-single-lock',
      toId: 'l3-separate-worker',
      kind: 'dot',
    },
    successEmployeeIds: [],
    stateSnapshot: prevState,
  });

  pushFrame({
    stageLabel: '5. Observe',
    caption:
      'Observing PMS schedule, HRIS mappings, rules, and previous action history.',
    actionColor: 'neutral',
    activeIds: ['l3-observe', 'l5-pms-adapter', 'l7-pms-mock', 'layer-6'],
    activeRuleText: null,
    activeDbTables: ['Employees', 'Review Cycles', 'Reviews', 'Action Logs'],
    packetRoute: { fromId: 'l7-pms-mock', toId: 'l3-observe', kind: 'dot' },
    successEmployeeIds: [],
    stateSnapshot: prevState,
  });

  pushFrame({
    stageLabel: '6. Reason',
    caption: `Computing days left, normalizing statuses, and prioritizing pending reviews for ${prevState.employees.length} employees.`,
    actionColor: 'neutral',
    activeIds: ['l3-observe', 'l3-reason'],
    activeRuleText: null,
    activeDbTables: [],
    packetRoute: { fromId: 'l3-observe', toId: 'l3-reason', kind: 'dot' },
    successEmployeeIds: [],
    stateSnapshot: prevState,
  });

  // Steps 7–14 per decision
  const newlyFiledEmployeeIds: string[] = [];

  for (const decision of decisions) {
    const runLog = nextState.actionLogs.find(
      (log) =>
        log.runId === `RUN-${String(runNumber).padStart(3, '0')}` &&
        log.idempotencyKey === decision.idempotencyKey,
    );
    const failedThisRun = runLog?.status === 'FAILED';
    const isRetryAttempt = (decision.attempt ?? 1) > 1;
    const color = mapDecisionToColor(decision, failedThisRun);
    const ruleText = mapDecisionToRuleText(decision);

    // 7. Rules Engine (highlight exact rule!)
    pushFrame({
      stageLabel: '7. Rules Engine',
      caption: `${decision.employeeName}: ${decision.reason}`,
      actionColor: isRetryAttempt && !failedThisRun ? 'amber' : color,
      activeIds: ['l3-reason', 'l3-rules-engine'],
      activeRuleText: ruleText,
      activeDbTables: ['Config Rule Settings'],
      packetRoute: { fromId: 'l3-reason', toId: 'l3-rules-engine', kind: 'dot' },
      successEmployeeIds: [...newlyFiledEmployeeIds],
      stateSnapshot: prevState,
    });

    // Skip/Wait/Duplicate/Missing-details branches
    if (
      decision.type === 'WAIT' ||
      decision.type === 'SKIP_PAUSED' ||
      decision.type === 'NO_OP_ALREADY_DONE'
    ) {
      pushFrame({
        stageLabel: '13. Update Log',
        caption: `${decision.employeeName}: ${decision.reason}`,
        actionColor: 'amber',
        activeIds: ['l3-rules-engine', 'l3-log'],
        activeRuleText: ruleText,
        activeDbTables: ['Audit Log'],
        packetRoute: {
          fromId: 'l3-rules-engine',
          toId: 'l3-log',
          kind: 'alert',
        },
        successEmployeeIds: [...newlyFiledEmployeeIds],
        stateSnapshot: nextState,
      });
      continue;
    }

    if (
      decision.type === 'SHOW_HR_MISSING_DETAILS' ||
      decision.type === 'SHOW_HR_MAX_RETRIES'
    ) {
      pushFrame({
        stageLabel: '11. Exception Queue',
        caption: `${decision.employeeName}: Sent nothing — queued in HR Exception Queue.`,
        actionColor: 'red',
        activeIds: ['l3-rules-engine', 'l5-exception-queue'],
        activeRuleText: ruleText,
        activeDbTables: [],
        packetRoute: {
          fromId: 'l3-rules-engine',
          toId: 'l5-exception-queue',
          kind: 'alert',
        },
        successEmployeeIds: [...newlyFiledEmployeeIds],
        stateSnapshot: nextState,
      });

      pushFrame({
        stageLabel: '14. Database',
        caption: `Recorded HR exception & audit trail for ${decision.employeeName}.`,
        actionColor: 'red',
        activeIds: ['l5-exception-queue', 'layer-6'],
        activeRuleText: ruleText,
        activeDbTables: ['Audit Log', 'Agent Runs'],
        packetRoute: {
          fromId: 'l5-exception-queue',
          toId: 'layer-6',
          kind: 'alert',
        },
        successEmployeeIds: [...newlyFiledEmployeeIds],
        stateSnapshot: nextState,
      });
      continue;
    }

    // Executable Action: 8. Log Intent -> 9. Act -> 10. Required Service -> 11. Adapter -> 12. External System -> 13. Update Log -> 14. Database
    const stepActionColor: ActionColor = isRetryAttempt ? 'amber' : color;

    // 8. Log Intent
    pushFrame({
      stageLabel: '8. Log Intent',
      caption: `${decision.employeeName}: Writing PENDING intent log with idempotency key before acting.`,
      actionColor: stepActionColor,
      activeIds: ['l3-rules-engine', 'l4-write-action-log'],
      activeRuleText: ruleText,
      activeDbTables: ['Action Logs'],
      packetRoute: {
        fromId: 'l3-rules-engine',
        toId: 'l4-write-action-log',
        kind: 'dot',
      },
      successEmployeeIds: [...newlyFiledEmployeeIds],
      stateSnapshot: prevState,
    });

    // 9. Act
    pushFrame({
      stageLabel: '9. Act',
      caption: `${decision.employeeName}: Dispatcher routing ${
        decision.type === 'SEND_REMINDER'
          ? `${getReminderStageLabel(decision.stage as ReminderStage)} Reminder`
          : decision.type === 'ESCALATE_HRBP'
            ? 'HRBP Escalation'
            : 'HRIS Filing'
      }${isRetryAttempt ? ` (Retry attempt #${decision.attempt})` : ''}.`,
      actionColor: stepActionColor,
      activeIds: ['l3-rules-engine', 'l3-act'],
      activeRuleText: ruleText,
      activeDbTables: [],
      packetRoute: {
        fromId: 'l3-rules-engine',
        toId: 'l3-act',
        kind: decision.type === 'SEND_REMINDER' ? 'envelope' : 'dot',
      },
      successEmployeeIds: [...newlyFiledEmployeeIds],
      stateSnapshot: prevState,
    });

    // Determine exact service, adapter, external system, DB table
    const serviceId =
      decision.type === 'SEND_REMINDER'
        ? 'l4-notification-service'
        : decision.type === 'ESCALATE_HRBP'
          ? 'l4-escalation-service'
          : 'l4-hris-filing-service';

    const adapterId =
      decision.type === 'FILE_HRIS' ? 'l5-hris-adapter' : 'l5-email-adapter';

    const externalId =
      decision.type === 'FILE_HRIS' ? 'l7-hris-simulated' : 'l7-email-smtp';

    const dbTable =
      decision.type === 'SEND_REMINDER'
        ? 'Reminders'
        : decision.type === 'ESCALATE_HRBP'
          ? 'Escalations'
          : 'HRIS Filings';

    // 10. Required Service
    pushFrame({
      stageLabel: '10. Required Service',
      caption: `${decision.employeeName}: Calling ${
        decision.type === 'SEND_REMINDER'
          ? `Notification Service (${decision.recipientName})`
          : decision.type === 'ESCALATE_HRBP'
            ? `Escalation Service (${decision.recipientName})`
            : 'HRIS Filing Service'
      }.`,
      actionColor: stepActionColor,
      activeIds: ['l3-act', serviceId],
      activeRuleText: ruleText,
      activeDbTables: [],
      packetRoute: {
        fromId: 'l3-act',
        toId: serviceId,
        kind: decision.type === 'SEND_REMINDER' ? 'envelope' : 'dot',
      },
      successEmployeeIds: [...newlyFiledEmployeeIds],
      stateSnapshot: prevState,
    });

    // 11. Adapter
    pushFrame({
      stageLabel: '11. Adapter',
      caption: `${decision.employeeName}: Translating safely through ${
        decision.type === 'FILE_HRIS' ? 'HRIS Adapter' : 'Email Adapter'
      }.`,
      actionColor: failedThisRun ? 'red' : stepActionColor,
      activeIds: [serviceId, adapterId],
      activeRuleText: ruleText,
      activeDbTables: [],
      packetRoute: {
        fromId: serviceId,
        toId: adapterId,
        kind: failedThisRun
          ? 'alert'
          : decision.type === 'SEND_REMINDER'
            ? 'envelope'
            : 'dot',
      },
      successEmployeeIds: [...newlyFiledEmployeeIds],
      stateSnapshot: prevState,
    });

    // 12. External System
    if (failedThisRun) {
      const failCount =
        nextState.failureCounts[decision.idempotencyKey ?? ''] ?? 1;
      pushFrame({
        stageLabel: '12. External System (Failed)',
        caption: `${decision.employeeName}: Simulated adapter failure (${failCount}/3)${
          failCount >= 3
            ? ' — 3 failures reached → escalating to HR Exception Queue!'
            : ' — scheduled for retry on next run.'
        }`,
        actionColor: 'red',
        activeIds:
          failCount >= 3
            ? [adapterId, externalId, 'l5-exception-queue']
            : [adapterId, externalId],
        activeRuleText: ruleText,
        activeDbTables: [],
        packetRoute: {
          fromId: adapterId,
          toId: failCount >= 3 ? 'l5-exception-queue' : externalId,
          kind: 'alert',
        },
        successEmployeeIds: [...newlyFiledEmployeeIds],
        stateSnapshot: prevState,
      });
    } else {
      if (decision.type === 'FILE_HRIS') {
        newlyFiledEmployeeIds.push(decision.employeeId);
      }
      pushFrame({
        stageLabel: '12. External System',
        caption:
          decision.type === 'SEND_REMINDER'
            ? `${decision.employeeName}: Email envelope dispatched via SMTP to ${decision.recipientName} (${decision.recipientRole}).`
            : decision.type === 'ESCALATE_HRBP'
              ? `${decision.employeeName}: Escalation dispatched via SMTP to ${decision.recipientName}.`
              : `${decision.employeeName}: Review filed to HRIS${
                  decision.isLate ? ' (Marked Late)' : ' (On Time)'
                }.`,
        actionColor: color,
        activeIds: [adapterId, externalId],
        activeRuleText: ruleText,
        activeDbTables: [],
        packetRoute: {
          fromId: adapterId,
          toId: externalId,
          kind:
            decision.type === 'SEND_REMINDER'
              ? 'envelope'
              : decision.type === 'FILE_HRIS'
                ? 'check'
                : 'dot',
        },
        successEmployeeIds: [...newlyFiledEmployeeIds],
        stateSnapshot: prevState,
      });
    }

    // 13. Update Log
    pushFrame({
      stageLabel: '13. Update Log',
      caption: `${decision.employeeName}: Updating Action Log (${
        failedThisRun ? 'FAILED' : 'SUCCESS'
      }) and Agent Worker log.`,
      actionColor: failedThisRun ? 'red' : color,
      activeIds: ['l4-write-action-log', 'l3-log'],
      activeRuleText: ruleText,
      activeDbTables: ['Action Logs'],
      packetRoute: {
        fromId: 'l4-write-action-log',
        toId: 'l3-log',
        kind: failedThisRun ? 'alert' : 'dot',
      },
      successEmployeeIds: [...newlyFiledEmployeeIds],
      stateSnapshot: nextState,
    });

    // 14. Database
    pushFrame({
      stageLabel: '14. Database',
      caption: `${decision.employeeName}: Persisted ${
        failedThisRun ? 'failure count & audit log' : dbTable
      } to Shared Agent Database.`,
      actionColor: failedThisRun ? 'red' : color,
      activeIds: ['l3-log', 'layer-6'],
      activeRuleText: ruleText,
      activeDbTables: failedThisRun
        ? ['Action Logs', 'Audit Log', 'Agent Runs']
        : [dbTable, 'Action Logs', 'Audit Log', 'Agent Runs'],
      packetRoute: {
        fromId: 'l3-log',
        toId: 'layer-6',
        kind:
          decision.type === 'FILE_HRIS' && !failedThisRun
            ? 'check'
            : failedThisRun
              ? 'alert'
              : 'dot',
      },
      successEmployeeIds: [...newlyFiledEmployeeIds],
      stateSnapshot: nextState,
    });
  }

  // Step 15: Dashboard update through FastAPI
  const summary = nextState.agentRuns[0];
  pushFrame({
    stageLabel: '15. Dashboard',
    caption: `Dashboard refreshed via FastAPI: ${summary.reminded} reminded, ${summary.escalated} escalated, ${summary.filed} filed, ${summary.failed} failed, ${summary.duplicatesPrevented} duplicate(s) blocked.`,
    actionColor:
      summary.failed > 0 || summary.exceptionsFlagged > 0
        ? 'red'
        : summary.filed > 0
          ? 'green'
          : summary.escalated > 0
            ? 'orange'
            : summary.reminded > 0
              ? 'blue'
              : 'amber',
    activeIds: [
      'layer-6',
      'l2-fastapi',
      'l2-feed-polling',
      'screen-1',
      'screen-2',
      'screen-3',
    ],
    activeRuleText: null,
    activeDbTables: ['Agent Runs'],
    packetRoute: {
      fromId: 'layer-6',
      toId: 'l2-fastapi',
      kind: summary.filed > 0 ? 'check' : 'dot',
    },
    successEmployeeIds: [...newlyFiledEmployeeIds],
    stateSnapshot: nextState,
  });

  return frames;
}
