import { describe, expect, it } from 'vitest';
import {
  HISTORICAL_KPIS,
  SAMPLE_CYCLE_ID,
  SAMPLE_EMPLOYEES,
} from '../../data/architectureData';
import {
  buildIdempotencyKey,
  diffCalendarDays,
  evaluateEmployeeReview,
  identifyPendingTargets,
} from '../decisionRules';
import {
  createScenarioState,
  hrCorrectMissingDetails,
  hrRetryFailedActions,
  runAgentCycle,
} from '../workflowEngine';
import type { ActionLogEntry, EmployeeReviewRecord } from '../types';

function getSampleEmployee(id: string): EmployeeReviewRecord {
  const emp = SAMPLE_EMPLOYEES.find((e) => e.id === id);
  if (!emp) throw new Error(`Missing sample employee ${id}`);
  return { ...emp, reminderHistory: [...emp.reminderHistory] };
}

describe('Sample Data Integrity', () => {
  it('contains only the three specified sample employees and historical KPIs', () => {
    expect(SAMPLE_EMPLOYEES.map((e) => e.name)).toEqual([
      'Aarav Mehta',
      'Sara Khan',
      'David Lee',
    ]);
    expect(HISTORICAL_KPIS).toEqual({
      onTimePct: 92,
      cycleTimeDays: 18,
      errorRatePct: 1.2,
    });
  });
});

describe('Deadline & Decision Rules', () => {
  it('waits when more than 5 days remain before due date', () => {
    const aarav = getSampleEmployee('emp-aarav'); // Due 2026-06-30
    expect(diffCalendarDays(aarav.dueDate, '2026-06-24')).toBe(6);

    const [decision] = evaluateEmployeeReview({
      employee: aarav,
      currentDate: '2026-06-24',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });

    expect(decision.type).toBe('WAIT');
    expect(decision.stage).toBe('WAIT');
  });

  it('triggers Gentle Reminder at 4 and 5 days remaining', () => {
    const aarav = getSampleEmployee('emp-aarav');
    for (const runDate of ['2026-06-25', '2026-06-26']) {
      const [decision] = evaluateEmployeeReview({
        employee: aarav,
        currentDate: runDate,
        cycleId: SAMPLE_CYCLE_ID,
        actionLogs: [],
        failureCounts: {},
      });
      expect(decision.type).toBe('SEND_REMINDER');
      expect(decision.stage).toBe('GENTLE');
    }
  });

  it('triggers Second Reminder at 2 and 3 days remaining', () => {
    const aarav = getSampleEmployee('emp-aarav');
    for (const runDate of ['2026-06-27', '2026-06-28']) {
      const [decision] = evaluateEmployeeReview({
        employee: aarav,
        currentDate: runDate,
        cycleId: SAMPLE_CYCLE_ID,
        actionLogs: [],
        failureCounts: {},
      });
      expect(decision.type).toBe('SEND_REMINDER');
      expect(decision.stage).toBe('SECOND');
    }
  });

  it('triggers Important Reminder at 0 and 1 day remaining', () => {
    const aarav = getSampleEmployee('emp-aarav');
    for (const runDate of ['2026-06-29', '2026-06-30']) {
      const [decision] = evaluateEmployeeReview({
        employee: aarav,
        currentDate: runDate,
        cycleId: SAMPLE_CYCLE_ID,
        actionLogs: [],
        failureCounts: {},
      });
      expect(decision.type).toBe('SEND_REMINDER');
      expect(decision.stage).toBe('IMPORTANT');
    }
  });

  it('escalates once to assigned HRBP when past due and pending', () => {
    const aarav = getSampleEmployee('emp-aarav'); // Due 2026-06-30
    const [decision] = evaluateEmployeeReview({
      employee: aarav,
      currentDate: '2026-07-01',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });

    expect(decision.type).toBe('ESCALATE_HRBP');
    expect(decision.recipientRole).toBe('HRBP');
    expect(decision.overdueDays).toBe(1);
  });

  it('sends nothing and flags HR when employee, manager, or HRBP details are missing/invalid', () => {
    const aarav = getSampleEmployee('emp-aarav');
    aarav.managerEmail = '';

    const [decision] = evaluateEmployeeReview({
      employee: aarav,
      currentDate: '2026-06-25',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });

    expect(decision.type).toBe('SHOW_HR_MISSING_DETAILS');
    expect(decision.idempotencyKey).toBeNull();
  });
});

describe('Pending-Person Identification', () => {
  it('reminds only the Manager when Self is Done and Manager is Pending (Aarav Mehta)', () => {
    const aarav = getSampleEmployee('emp-aarav');
    const targets = identifyPendingTargets(aarav);
    expect(targets).toEqual([
      {
        role: 'Manager',
        name: 'Priya Sharma',
        email: 'priya.sharma@company.com',
      },
    ]);

    const decisions = evaluateEmployeeReview({
      employee: aarav,
      currentDate: '2026-06-25',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });
    expect(decisions).toHaveLength(1);
    expect(decisions[0].recipientRole).toBe('Manager');
    expect(decisions[0].recipientName).toBe('Priya Sharma');
  });

  it('reminds only the Employee when Self is Pending and Manager is Done (Sara Khan)', () => {
    const sara = getSampleEmployee('emp-sara');
    const targets = identifyPendingTargets(sara);
    expect(targets).toEqual([
      {
        role: 'Employee',
        name: 'Sara Khan',
        email: 'sara.khan@company.com',
      },
    ]);

    const decisions = evaluateEmployeeReview({
      employee: sara,
      currentDate: '2026-06-25',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });
    expect(decisions).toHaveLength(1);
    expect(decisions[0].recipientRole).toBe('Employee');
    expect(decisions[0].recipientName).toBe('Sara Khan');
  });

  it('identifies both Employee and Manager independently when both are pending', () => {
    const sara = getSampleEmployee('emp-sara');
    sara.managerStatus = 'Pending';

    const decisions = evaluateEmployeeReview({
      employee: sara,
      currentDate: '2026-06-25',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });

    expect(decisions).toHaveLength(2);
    expect(decisions.map((d) => d.recipientRole)).toEqual([
      'Employee',
      'Manager',
    ]);
  });
});

describe('Deduplication & HRIS Filing Eligibility', () => {
  it('prevents repeating the same reminder stage for the same person', () => {
    const state0 = createScenarioState('reminder');
    const state1 = runAgentCycle(state0, '2026-06-25'); // 5 days left -> Gentle
    expect(state1.reminders).toHaveLength(2); // Aarav's manager + Sara

    // Next day still in Gentle window (4 days left: 2026-06-26) -> should not repeat Gentle!
    const state2 = runAgentCycle(state1, '2026-06-26');
    expect(state2.reminders).toHaveLength(2);
    expect(state2.agentRuns[0].reminded).toBe(0);
    expect(state2.agentRuns[0].duplicatesPrevented).toBeGreaterThanOrEqual(2);
  });

  it('prevents duplicate HRBP escalations across consecutive overdue runs', () => {
    const state0 = createScenarioState('escalation');
    const state1 = runAgentCycle(state0); // 2026-07-01
    expect(state1.escalations).toHaveLength(2); // Aarav & Sara

    const state2 = runAgentCycle(state1); // 2026-07-02
    expect(state2.escalations).toHaveLength(2); // Still 2, never repeated
    expect(state2.agentRuns[0].escalated).toBe(0);
    expect(state2.agentRuns[0].duplicatesPrevented).toBe(3); // Aarav + Sara escalations + David already filed
    expect(
      state2.lastRunDecisions
        .filter((d) => d.stage === 'OVERDUE')
        .every((d) => d.type === 'NO_OP_ALREADY_DONE'),
    ).toBe(true);
  });

  it('files to HRIS only when both assessments are done and marks late filings', () => {
    const david = getSampleEmployee('emp-david'); // Due 28 Jun, Both Done 28 Jun
    const [onTimeDecision] = evaluateEmployeeReview({
      employee: david,
      currentDate: '2026-06-28',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });
    expect(onTimeDecision.type).toBe('FILE_HRIS');
    expect(onTimeDecision.isLate).toBe(false);

    const saraLate = getSampleEmployee('emp-sara'); // Due 30 Jun
    saraLate.selfStatus = 'Done';
    saraLate.managerStatus = 'Done';
    saraLate.completedDate = '2026-07-01';
    const [lateDecision] = evaluateEmployeeReview({
      employee: saraLate,
      currentDate: '2026-07-01',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });
    expect(lateDecision.type).toBe('FILE_HRIS');
    expect(lateDecision.isLate).toBe(true);

    const aaravPending = getSampleEmployee('emp-aarav');
    const [pendingDecision] = evaluateEmployeeReview({
      employee: aaravPending,
      currentDate: '2026-06-28',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: [],
      failureCounts: {},
    });
    expect(pendingDecision.type).not.toBe('FILE_HRIS');
  });
});

describe('Idempotency, Failure Retry & Three-Failure HR Escalation', () => {
  it('writes deterministic idempotency keys and blocks duplicate runs', () => {
    const state0 = createScenarioState('duplicate-run');
    const state1 = runAgentCycle(state0); // Run 1 on 2026-06-25
    expect(state1.agentRuns[0].reminded).toBe(2);
    expect(state1.agentRuns[0].filed).toBe(1);
    expect(state1.hrisFilings[0].recordId).toBe('HRIS-2026-001');

    // Run 2 on exact same day (2026-06-25)
    const state2 = runAgentCycle(state1);
    expect(state2.agentRuns[0].reminded).toBe(0);
    expect(state2.agentRuns[0].filed).toBe(0);
    expect(state2.agentRuns[0].duplicatesPrevented).toBe(3);
    expect(state2.reminders).toHaveLength(2);
    expect(state2.hrisFilings).toHaveLength(1);
  });

  it('retries failed actions on next run and escalates to HR after 3 failures', () => {
    const state0 = createScenarioState('failure-retry');

    // Attempt 1 -> fails (1/3)
    const retry1 = runAgentCycle(state0);
    expect(retry1.agentRuns[0].failed).toBe(1);
    const key = buildIdempotencyKey(
      SAMPLE_CYCLE_ID,
      'emp-aarav',
      'REMINDER',
      'SECOND',
      'Manager',
    );
    expect(retry1.failureCounts[key]).toBe(1);
    expect(retry1.exceptions).toHaveLength(0);

    // Attempt 2 & 3 -> retries exact same idempotency key up to 3 failures
    const retry2 = runAgentCycle(retry1);
    const retry3 = runAgentCycle(retry2);

    expect(retry3.failureCounts[key]).toBe(3);
    expect(
      retry3.exceptions.some(
        (ex) =>
          ex.employeeId === 'emp-aarav' &&
          ex.category === 'MAX_RETRIES_EXCEEDED',
      ),
    ).toBe(true);

    // 4th attempt must NOT re-execute automatically; decision becomes SHOW_HR_MAX_RETRIES
    const retry4 = runAgentCycle(retry3);
    expect(retry4.agentRuns[0].failed).toBe(0);
    expect(retry4.agentRuns[0].exceptionsFlagged).toBe(1);

    // Pure decision check confirms SHOW_HR_MAX_RETRIES
    const [decisionAfter3] = evaluateEmployeeReview({
      employee: retry3.employees[0],
      currentDate: '2026-06-28',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: retry3.actionLogs,
      failureCounts: retry3.failureCounts,
    });
    expect(decisionAfter3.type).toBe('SHOW_HR_MAX_RETRIES');

    // HR Retry recovers cleanly
    const recovered = hrRetryFailedActions(retry3);
    expect(recovered.actionLogs.some((l) => l.status === 'SUCCESS')).toBe(true);
  });

  it('prevents re-execution if a SUCCESS action log already exists for an idempotency key', () => {
    const aarav = getSampleEmployee('emp-aarav');
    const key = buildIdempotencyKey(
      SAMPLE_CYCLE_ID,
      aarav.id,
      'REMINDER',
      'GENTLE',
      'Manager',
    );
    const priorLogs: ActionLogEntry[] = [
      {
        id: 'act-1',
        runId: 'RUN-001',
        cycleId: SAMPLE_CYCLE_ID,
        employeeId: aarav.id,
        employeeName: aarav.name,
        actionType: 'REMINDER',
        stage: 'GENTLE',
        recipientRole: 'Manager',
        idempotencyKey: key,
        status: 'SUCCESS',
        attempt: 1,
        date: '2026-06-25',
        reason: 'Already sent',
      },
    ];

    const [decision] = evaluateEmployeeReview({
      employee: aarav,
      currentDate: '2026-06-25',
      cycleId: SAMPLE_CYCLE_ID,
      actionLogs: priorLogs,
      failureCounts: {},
    });

    expect(decision.type).toBe('NO_OP_ALREADY_DONE');
  });
});

describe('All Seven Demo Scenarios Reset & Execution', () => {
  it('1. Full Story progresses through Gentle, Second, Important, Filing, and Escalation', () => {
    let s = createScenarioState('full-story');
    s = runAgentCycle(s); // 25 Jun -> Gentle + David HRIS filing
    expect(s.hrisFilings).toHaveLength(1);
    expect(s.reminders).toHaveLength(2);
    s = runAgentCycle(s); // 28 Jun -> Second
    expect(s.reminders).toHaveLength(4);
    s = runAgentCycle(s); // 29 Jun -> Important
    expect(s.reminders).toHaveLength(6);
    s = runAgentCycle(s); // 1 Jul -> Overdue Escalation
    expect(s.escalations).toHaveLength(2);
  });

  it('4. HRIS Filing handles both on-time and late filings cleanly', () => {
    let s = createScenarioState('hris-filing');
    s = runAgentCycle(s); // 28 Jun: David on-time, Sara marked late (completed 1 Jul)
    const davidFiling = s.hrisFilings.find((f) => f.employeeId === 'emp-david');
    const saraFiling = s.hrisFilings.find((f) => f.employeeId === 'emp-sara');
    expect(davidFiling?.filedLate).toBe(false);
    expect(saraFiling?.filedLate).toBe(true);
  });

  it('5. Missing Details blocks sending and supports HR Correct recovery', () => {
    let s = createScenarioState('missing-details');
    s = runAgentCycle(s);
    expect(s.reminders).toHaveLength(0);
    expect(s.exceptions).toHaveLength(2);
    expect(s.hrisFilings).toHaveLength(1); // David still files cleanly

    s = hrCorrectMissingDetails(s);
    s = runAgentCycle(s);
    expect(s.reminders).toHaveLength(2);
    expect(s.exceptions.every((ex) => ex.resolved)).toBe(true);
  });

  it('resets cleanly when switching between any of the seven scenarios', () => {
    const scenarioIds = [
      'full-story',
      'reminder',
      'escalation',
      'hris-filing',
      'missing-details',
      'failure-retry',
      'duplicate-run',
    ] as const;

    for (const id of scenarioIds) {
      const fresh = createScenarioState(id);
      expect(fresh.scenarioId).toBe(id);
      expect(fresh.runNumber).toBe(0);
      expect(fresh.employees).toHaveLength(3);
      expect(fresh.reminders).toHaveLength(0);
      expect(fresh.escalations).toHaveLength(0);
      expect(fresh.hrisFilings).toHaveLength(0);
      expect(fresh.exceptions).toHaveLength(0);
      expect(fresh.kpis).toEqual(HISTORICAL_KPIS);
    }
  });
});
