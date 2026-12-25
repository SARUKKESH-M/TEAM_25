import type {
  ActionLogEntry,
  AgentDecision,
  EmployeeReviewRecord,
  PendingTarget,
  ReminderStage,
} from './types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return EMAIL_REGEX.test(email.trim());
}

/**
 * Computes whole calendar days from currentDate to dueDate (dueDate - currentDate).
 * Positive = days remaining; 0 = due today; negative = overdue days.
 */
export function diffCalendarDays(dueDate: string, currentDate: string): number {
  const [dy, dm, dd] = dueDate.split('-').map(Number);
  const [cy, cm, cd] = currentDate.split('-').map(Number);
  const dueUtc = Date.UTC(dy, dm - 1, dd);
  const curUtc = Date.UTC(cy, cm - 1, cd);
  return Math.round((dueUtc - curUtc) / 86_400_000);
}

export function getReminderStageForDaysLeft(daysLeft: number): ReminderStage | null {
  if (daysLeft >= 4 && daysLeft <= 5) return 'GENTLE';
  if (daysLeft >= 2 && daysLeft <= 3) return 'SECOND';
  if (daysLeft >= 0 && daysLeft <= 1) return 'IMPORTANT';
  return null;
}

export function getReminderStageLabel(stage: ReminderStage): string {
  switch (stage) {
    case 'GENTLE':
      return 'Gentle';
    case 'SECOND':
      return 'Second';
    case 'IMPORTANT':
      return 'Important';
  }
}

export function identifyPendingTargets(
  employee: EmployeeReviewRecord,
): PendingTarget[] {
  const targets: PendingTarget[] = [];
  if (employee.selfStatus === 'Pending') {
    targets.push({
      role: 'Employee',
      name: employee.name,
      email: employee.email,
    });
  }
  if (employee.managerStatus === 'Pending') {
    targets.push({
      role: 'Manager',
      name: employee.managerName,
      email: employee.managerEmail,
    });
  }
  return targets;
}

export function hasMissingOrInvalidDetails(
  employee: EmployeeReviewRecord,
): string | null {
  if (!isValidEmail(employee.email)) {
    return `Missing or invalid employee email for ${employee.name}`;
  }
  if (!employee.managerName.trim() || !isValidEmail(employee.managerEmail)) {
    return `Missing or invalid manager details for ${employee.name}`;
  }
  if (!employee.hrbpName.trim() || !isValidEmail(employee.hrbpEmail)) {
    return `Missing or invalid HRBP details for ${employee.name}`;
  }
  return null;
}

export function buildIdempotencyKey(
  cycleId: string,
  employeeId: string,
  actionType: 'REMINDER' | 'ESCALATION' | 'HRIS_FILING',
  stage: string,
  recipientRole: string,
): string {
  return `${cycleId}:${employeeId}:${actionType}:${stage}:${recipientRole}`;
}

export function hasSuccessfulAction(
  actionLogs: ActionLogEntry[],
  idempotencyKey: string,
): boolean {
  return actionLogs.some(
    (log) => log.idempotencyKey === idempotencyKey && log.status === 'SUCCESS',
  );
}

export function deriveEmployeeDisplayStatus(
  employee: EmployeeReviewRecord,
): string {
  if (employee.hrisRecordId) {
    return employee.filedLate ? 'Completed (Late)' : 'Completed';
  }
  if (employee.selfStatus === 'Done' && employee.managerStatus === 'Done') {
    return 'Completed';
  }
  if (employee.selfStatus === 'Pending' && employee.managerStatus === 'Pending') {
    return 'Both Pending';
  }
  if (employee.selfStatus === 'Pending') {
    return 'Self Pending';
  }
  return 'Manager Pending';
}

export interface EvaluateReviewInput {
  employee: EmployeeReviewRecord;
  currentDate: string;
  cycleId: string;
  actionLogs: ActionLogEntry[];
  failureCounts: Record<string, number>;
}

/**
 * Pure deterministic decision function implementing all Configurable Rules Engine rules.
 * Zero side effects and no LLM usage.
 */
export function evaluateEmployeeReview({
  employee,
  currentDate,
  cycleId,
  actionLogs,
  failureCounts,
}: EvaluateReviewInput): AgentDecision[] {
  const daysLeft = diffCalendarDays(employee.dueDate, currentDate);

  // 1. Paused by HR
  if (employee.paused) {
    return [
      {
        employeeId: employee.id,
        employeeName: employee.name,
        type: 'SKIP_PAUSED',
        stage: 'NONE',
        recipientRole: 'SYSTEM',
        recipientName: 'HR Controls',
        recipientEmail: '',
        idempotencyKey: null,
        daysLeft,
        reason: 'Workflow paused by HR',
      },
    ];
  }

  // 2. Already filed to HRIS -> Never repeat
  if (employee.hrisRecordId) {
    return [
      {
        employeeId: employee.id,
        employeeName: employee.name,
        type: 'NO_OP_ALREADY_DONE',
        stage: 'COMPLETE',
        recipientRole: 'SYSTEM',
        recipientName: 'HRIS',
        recipientEmail: '',
        idempotencyKey: buildIdempotencyKey(
          cycleId,
          employee.id,
          'HRIS_FILING',
          'COMPLETE',
          'SYSTEM',
        ),
        daysLeft,
        reason: `Already filed to HRIS (${employee.hrisRecordId}) — do not repeat`,
      },
    ];
  }

  // 3. Missing or incorrect details -> Send nothing and show HR
  const detailError = hasMissingOrInvalidDetails(employee);
  if (detailError) {
    return [
      {
        employeeId: employee.id,
        employeeName: employee.name,
        type: 'SHOW_HR_MISSING_DETAILS',
        stage: 'NONE',
        recipientRole: 'SYSTEM',
        recipientName: 'HR',
        recipientEmail: '',
        idempotencyKey: null,
        daysLeft,
        reason: `${detailError} — send nothing and show HR`,
      },
    ];
  }

  // 4. Both assessments done -> File to HRIS (mark late if completed after due date)
  if (employee.selfStatus === 'Done' && employee.managerStatus === 'Done') {
    const idempotencyKey = buildIdempotencyKey(
      cycleId,
      employee.id,
      'HRIS_FILING',
      'COMPLETE',
      'SYSTEM',
    );

    if (hasSuccessfulAction(actionLogs, idempotencyKey)) {
      return [
        {
          employeeId: employee.id,
          employeeName: employee.name,
          type: 'NO_OP_ALREADY_DONE',
          stage: 'COMPLETE',
          recipientRole: 'SYSTEM',
          recipientName: 'HRIS',
          recipientEmail: '',
          idempotencyKey,
          daysLeft,
          reason: 'HRIS filing already succeeded — do not repeat',
        },
      ];
    }

    const failureCount = failureCounts[idempotencyKey] ?? 0;
    if (failureCount >= 3) {
      return [
        {
          employeeId: employee.id,
          employeeName: employee.name,
          type: 'SHOW_HR_MAX_RETRIES',
          stage: 'COMPLETE',
          recipientRole: 'SYSTEM',
          recipientName: 'HR',
          recipientEmail: '',
          idempotencyKey,
          daysLeft,
          failureCount,
          reason: 'HRIS filing failed 3 times — Show HR',
        },
      ];
    }

    const effectiveCompletionDate = employee.completedDate ?? currentDate;
    const isLate =
      effectiveCompletionDate > employee.dueDate || currentDate > employee.dueDate;

    return [
      {
        employeeId: employee.id,
        employeeName: employee.name,
        type: 'FILE_HRIS',
        stage: 'COMPLETE',
        recipientRole: 'SYSTEM',
        recipientName: 'HRIS',
        recipientEmail: '',
        idempotencyKey,
        daysLeft,
        isLate,
        attempt: failureCount + 1,
        reason: isLate
          ? 'Both assessments done after due date — File to HRIS (Late)'
          : 'Both assessments done — File to HRIS',
      },
    ];
  }

  // 5. Past due and pending -> Escalate once to assigned HRBP
  if (daysLeft < 0) {
    const overdueDays = Math.abs(daysLeft);
    const idempotencyKey = buildIdempotencyKey(
      cycleId,
      employee.id,
      'ESCALATION',
      'OVERDUE',
      'HRBP',
    );

    if (employee.escalated || hasSuccessfulAction(actionLogs, idempotencyKey)) {
      return [
        {
          employeeId: employee.id,
          employeeName: employee.name,
          type: 'NO_OP_ALREADY_DONE',
          stage: 'OVERDUE',
          recipientRole: 'HRBP',
          recipientName: employee.hrbpName,
          recipientEmail: employee.hrbpEmail,
          idempotencyKey,
          daysLeft,
          overdueDays,
          reason: 'Already escalated once to HRBP — do not repeat',
        },
      ];
    }

    const failureCount = failureCounts[idempotencyKey] ?? 0;
    if (failureCount >= 3) {
      return [
        {
          employeeId: employee.id,
          employeeName: employee.name,
          type: 'SHOW_HR_MAX_RETRIES',
          stage: 'OVERDUE',
          recipientRole: 'HRBP',
          recipientName: 'HR',
          recipientEmail: '',
          idempotencyKey,
          daysLeft,
          overdueDays,
          failureCount,
          reason: 'HRBP escalation failed 3 times — Show HR',
        },
      ];
    }

    return [
      {
        employeeId: employee.id,
        employeeName: employee.name,
        type: 'ESCALATE_HRBP',
        stage: 'OVERDUE',
        recipientRole: 'HRBP',
        recipientName: employee.hrbpName,
        recipientEmail: employee.hrbpEmail,
        idempotencyKey,
        daysLeft,
        overdueDays,
        attempt: failureCount + 1,
        reason: `Overdue by ${overdueDays} day(s) — Escalate once to assigned HRBP`,
      },
    ];
  }

  // 6. More than 5 days left -> Wait
  const stage = getReminderStageForDaysLeft(daysLeft);
  if (!stage) {
    return [
      {
        employeeId: employee.id,
        employeeName: employee.name,
        type: 'WAIT',
        stage: 'WAIT',
        recipientRole: 'SYSTEM',
        recipientName: '',
        recipientEmail: '',
        idempotencyKey: null,
        daysLeft,
        reason: `${daysLeft} days left (> 5 days) — Wait`,
      },
    ];
  }

  // 7. Reminder window (4–5 Gentle, 2–3 Second, 0–1 Important) -> Remind ONLY pending person(s), once per stage
  const pendingTargets = identifyPendingTargets(employee);
  return pendingTargets.map((target) => {
    const idempotencyKey = buildIdempotencyKey(
      cycleId,
      employee.id,
      'REMINDER',
      stage,
      target.role,
    );

    if (hasSuccessfulAction(actionLogs, idempotencyKey)) {
      return {
        employeeId: employee.id,
        employeeName: employee.name,
        type: 'NO_OP_ALREADY_DONE',
        stage,
        recipientRole: target.role,
        recipientName: target.name,
        recipientEmail: target.email,
        idempotencyKey,
        daysLeft,
        reason: `${getReminderStageLabel(stage)} reminder already sent to ${target.role} — do not repeat`,
      };
    }

    const failureCount = failureCounts[idempotencyKey] ?? 0;
    if (failureCount >= 3) {
      return {
        employeeId: employee.id,
        employeeName: employee.name,
        type: 'SHOW_HR_MAX_RETRIES',
        stage,
        recipientRole: target.role,
        recipientName: 'HR',
        recipientEmail: '',
        idempotencyKey,
        daysLeft,
        failureCount,
        reason: `${getReminderStageLabel(stage)} reminder failed 3 times — Show HR`,
      };
    }

    return {
      employeeId: employee.id,
      employeeName: employee.name,
      type: 'SEND_REMINDER',
      stage,
      recipientRole: target.role,
      recipientName: target.name,
      recipientEmail: target.email,
      idempotencyKey,
      daysLeft,
      attempt: failureCount + 1,
      reason: `${daysLeft} day(s) left — ${getReminderStageLabel(stage)} reminder to pending ${target.role} (${target.name})`,
    };
  });
}
