import { describe, expect, it } from 'vitest';
import { buildRunAnimationFrames } from '../animationTimeline';
import { createScenarioState, runAgentCycle } from '../workflowEngine';

describe('Animation Timeline Builder (Phase 3)', () => {
  it('follows the exact 15-stage execution order with action-specific colors, packets, and rules', () => {
    const s0 = createScenarioState('full-story');
    const s1 = runAgentCycle(s0); // 25 Jun: Reminder (Aarav, Sara) + HRIS Filing (David)
    const frames = buildRunAnimationFrames(s0, s1);

    const stageLabels = frames.map((f) => f.stageLabel);
    expect(stageLabels.slice(0, 6)).toEqual([
      '1. Scheduler',
      '2. Missed Run Catch-up',
      '3. Worker Lock',
      '4. Agent Worker',
      '5. Observe',
      '6. Reason',
    ]);
    expect(stageLabels[stageLabels.length - 1]).toBe('15. Dashboard');

    // Reminder action (blue, envelope packet, Notification Service + Email Adapter ONLY)
    const reminderServiceFrame = frames.find(
      (f) =>
        f.stageLabel === '10. Required Service' &&
        f.activeIds.includes('l4-notification-service'),
    );
    expect(reminderServiceFrame?.actionColor).toBe('blue');
    expect(reminderServiceFrame?.packetRoute?.kind).toBe('envelope');
    expect(reminderServiceFrame?.activeIds).not.toContain('l4-hris-filing-service');
    expect(reminderServiceFrame?.activeRuleText).toBe(
      '4 to 5 days → Gentle reminder',
    );

    const reminderExternalFrame = frames.find(
      (f) =>
        f.stageLabel === '12. External System' &&
        f.activeIds.includes('l7-email-smtp'),
    );
    expect(reminderExternalFrame?.packetRoute?.kind).toBe('envelope');

    // HRIS Filing action (green, check packet, HRIS Filing Service + HRIS Adapter ONLY)
    const hrisServiceFrame = frames.find(
      (f) =>
        f.stageLabel === '10. Required Service' &&
        f.activeIds.includes('l4-hris-filing-service'),
    );
    expect(hrisServiceFrame?.actionColor).toBe('green');
    expect(hrisServiceFrame?.activeRuleText).toBe('Both done → File');

    const hrisExternalFrame = frames.find(
      (f) =>
        f.stageLabel === '12. External System' &&
        f.activeIds.includes('l7-hris-simulated'),
    );
    expect(hrisExternalFrame?.actionColor).toBe('green');
    expect(hrisExternalFrame?.packetRoute?.kind).toBe('check');
  });

  it('uses orange for escalation, red for failure/missing details, and amber for retries', () => {
    // Escalation -> Orange
    const esc0 = createScenarioState('escalation');
    const esc1 = runAgentCycle(esc0);
    const escFrames = buildRunAnimationFrames(esc0, esc1);
    const escService = escFrames.find((f) =>
      f.activeIds.includes('l4-escalation-service'),
    );
    expect(escService?.actionColor).toBe('orange');
    expect(escService?.activeRuleText).toBe('Overdue → Escalate once to HRBP');

    // Missing details -> Red + Exception Queue
    const miss0 = createScenarioState('missing-details');
    const miss1 = runAgentCycle(miss0);
    const missFrames = buildRunAnimationFrames(miss0, miss1);
    const excFrame = missFrames.find((f) =>
      f.activeIds.includes('l5-exception-queue'),
    );
    expect(excFrame?.actionColor).toBe('red');
    expect(excFrame?.activeRuleText).toBe(
      'Missing or wrong details → Show HR',
    );

    // Failure & Retry: Run 1 fails (red), Run 2 retries (amber on Act/Service, red on External Failure)
    const fail0 = createScenarioState('failure-retry');
    const fail1 = runAgentCycle(fail0);
    const fail2 = runAgentCycle(fail1);
    const retryFrames = buildRunAnimationFrames(fail1, fail2);
    const retryAct = retryFrames.find(
      (f) => f.stageLabel === '9. Act' && f.caption.includes('Retry attempt #2'),
    );
    expect(retryAct?.actionColor).toBe('amber');
    const failedExternal = retryFrames.find(
      (f) => f.stageLabel === '12. External System (Failed)',
    );
    expect(failedExternal?.actionColor).toBe('red');
  });

  it('highlights duplicate-run prevention without executing services or external systems', () => {
    const dup0 = createScenarioState('duplicate-run');
    const dup1 = runAgentCycle(dup0);
    const dup2 = runAgentCycle(dup1);
    const dup2Frames = buildRunAnimationFrames(dup1, dup2);

    const rulesFrames = dup2Frames.filter(
      (f) => f.stageLabel === '7. Rules Engine',
    );
    expect(rulesFrames.length).toBeGreaterThanOrEqual(3);
    expect(
      rulesFrames.every(
        (f) => f.activeRuleText === 'Already successful → Do not repeat',
      ),
    ).toBe(true);
    expect(
      dup2Frames.some((f) => f.stageLabel === '10. Required Service'),
    ).toBe(false);
  });
});
