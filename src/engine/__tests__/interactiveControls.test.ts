import { describe, expect, it } from 'vitest';
import { COMPONENT_DETAILS } from '../../data/componentDetails';
import { buildRunAnimationFrames } from '../animationTimeline';
import {
  canAccessHrControls,
  filterActivityFeedByRole,
  filterEmployeesByRole,
} from '../roleVisibility';
import { createScenarioState, runAgentCycle } from '../workflowEngine';

describe('Role Switching & Visibility Rules (Phase 4)', () => {
  it('enforces HR-only access for manual run and HR controls', () => {
    expect(canAccessHrControls('HR')).toBe(true);
    expect(canAccessHrControls('HRBP')).toBe(false);
    expect(canAccessHrControls('Manager')).toBe(false);
  });

  it('scopes employees accurately across HR, HRBP, and each Manager team', () => {
    const state = createScenarioState('full-story');

    const hrEmployees = filterEmployeesByRole(
      state.employees,
      'HR',
      'Priya Sharma',
    );
    expect(hrEmployees.map((e) => e.name)).toEqual([
      'Aarav Mehta',
      'Sara Khan',
      'David Lee',
    ]);

    const hrbpEmployees = filterEmployeesByRole(
      state.employees,
      'HRBP',
      'Priya Sharma',
    );
    expect(hrbpEmployees.map((e) => e.name)).toEqual([
      'Aarav Mehta',
      'Sara Khan',
    ]);

    expect(
      filterEmployeesByRole(state.employees, 'Manager', 'Priya Sharma').map(
        (e) => e.name,
      ),
    ).toEqual(['Aarav Mehta']);
    expect(
      filterEmployeesByRole(state.employees, 'Manager', 'Rohan Verma').map(
        (e) => e.name,
      ),
    ).toEqual(['Sara Khan']);
    expect(
      filterEmployeesByRole(state.employees, 'Manager', 'Meena Nair').map(
        (e) => e.name,
      ),
    ).toEqual(['David Lee']);
  });

  it('enforces role visibility consistently in the Activity Feed', () => {
    const s0 = createScenarioState('full-story');
    const s1 = runAgentCycle(s0); // Aarav reminder, Sara reminder, David HRIS filing

    const hrFeed = filterActivityFeedByRole(
      s1.activityFeed,
      s1.employees,
      s1.employees,
      'HR',
    );
    expect(hrFeed.some((f) => f.detail.includes('Aarav Mehta'))).toBe(true);
    expect(hrFeed.some((f) => f.detail.includes('Sara Khan'))).toBe(true);
    expect(hrFeed.some((f) => f.title.includes('David Lee'))).toBe(true);

    const hrbpVisible = filterEmployeesByRole(
      s1.employees,
      'HRBP',
      'Priya Sharma',
    );
    const hrbpFeed = filterActivityFeedByRole(
      s1.activityFeed,
      s1.employees,
      hrbpVisible,
      'HRBP',
    );
    expect(hrbpFeed.some((f) => f.detail.includes('Aarav Mehta'))).toBe(true);
    expect(hrbpFeed.some((f) => f.detail.includes('Sara Khan'))).toBe(true);
    expect(hrbpFeed.some((f) => f.title.includes('David Lee'))).toBe(false);

    const priyaVisible = filterEmployeesByRole(
      s1.employees,
      'Manager',
      'Priya Sharma',
    );
    const priyaFeed = filterActivityFeedByRole(
      s1.activityFeed,
      s1.employees,
      priyaVisible,
      'Manager',
    );
    expect(priyaFeed.some((f) => f.detail.includes('Aarav Mehta'))).toBe(true);
    expect(priyaFeed.some((f) => f.detail.includes('Sara Khan'))).toBe(false);
    expect(priyaFeed.some((f) => f.title.includes('David Lee'))).toBe(false);
  });
});

describe('Component Details Catalog (Phase 4)', () => {
  it('defines purpose, inputs, and outputs for all architecture components across layers 1-7', () => {
    const requiredComponentIds = [
      'screen-1',
      'screen-2',
      'screen-3',
      'manual-run',
      'l2-fastapi',
      'l2-login',
      'l2-rbac',
      'l2-validation',
      'l2-feed-polling',
      'l2-hr-controls',
      'l2-health-check',
      'l3-apscheduler',
      'l3-catch-up',
      'l3-single-lock',
      'l3-separate-worker',
      'l3-observe',
      'l3-reason',
      'l3-rules-engine',
      'l3-act',
      'l3-log',
      'l4-write-action-log',
      'l4-notification-service',
      'l4-escalation-service',
      'l4-hris-filing-service',
      'l4-metrics-kpi-service',
      'l5-pms-adapter',
      'l5-hris-adapter',
      'l5-email-adapter',
      'l5-exception-queue',
      'layer-6',
      'l7-pms-mock',
      'l7-hris-simulated',
      'l7-email-smtp',
    ];

    for (const id of requiredComponentIds) {
      const detail = COMPONENT_DETAILS[id];
      expect(detail).toBeDefined();
      expect(detail.purpose.length).toBeGreaterThan(10);
      expect(detail.inputs.length).toBeGreaterThan(0);
      expect(detail.outputs.length).toBeGreaterThan(0);
    }
  });
});

describe('Timeline Replay & Snapshot Integrity (Phase 4)', () => {
  it('preserves immutable snapshots per frame so stepping/jumping never mutates prior runs', () => {
    const s0 = createScenarioState('full-story');
    const s1 = runAgentCycle(s0);
    const s2 = runAgentCycle(s1);

    const f1 = buildRunAnimationFrames(s0, s1);
    const f2 = buildRunAnimationFrames(s1, s2);
    const allFrames = [...f1, ...f2];

    // Jumping back to Run 1 Dashboard frame preserves Run 1 state (2 reminders, 1 filing)
    const run1End = allFrames[f1.length - 1];
    expect(run1End.runNumber).toBe(1);
    expect(run1End.stateSnapshot.reminders).toHaveLength(2);
    expect(run1End.stateSnapshot.hrisFilings).toHaveLength(1);

    // Jumping to Run 2 Dashboard frame preserves Run 2 state (4 reminders, 1 filing)
    const run2End = allFrames[allFrames.length - 1];
    expect(run2End.runNumber).toBe(2);
    expect(run2End.stateSnapshot.reminders).toHaveLength(4);
    expect(run2End.stateSnapshot.hrisFilings).toHaveLength(1);
  });
});
