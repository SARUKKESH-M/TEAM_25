import { useCallback, useEffect, useRef, useState } from 'react';
import { HeaderSection } from './components/HeaderSection';
import {
  type PlaybackSpeed,
  WorkflowControlsBar,
} from './components/WorkflowControlsBar';
import { Layer1Experience } from './components/Layer1Experience';
import { Layer2ApiSecurity } from './components/Layer2ApiSecurity';
import { Layer3Orchestration } from './components/Layer3Orchestration';
import { Layer4Services } from './components/Layer4Services';
import { Layer5Integration } from './components/Layer5Integration';
import { Layer6DataState } from './components/Layer6DataState';
import { Layer7External } from './components/Layer7External';
import { CrossCuttingFooter } from './components/CrossCuttingFooter';
import { ArchitectureConnectors } from './components/ArchitectureConnectors';
import { ComponentDetailsPanel } from './components/ComponentDetailsPanel';
import { COMPONENT_DETAILS } from './data/componentDetails';
import {
  type AnimationFrame,
  buildRunAnimationFrames,
} from './engine/animationTimeline';
import {
  canAccessHrControls,
  filterActivityFeedByRole,
  filterEmployeesByRole,
  type UserRole,
} from './engine/roleVisibility';
import {
  createScenarioState,
  hrCorrectMissingDetails,
  hrRetryFailedActions,
  runAgentCycle,
  toggleAgentPaused,
} from './engine/workflowEngine';
import type { ScenarioId, WorkflowEngineState } from './engine/types';

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const elementsRef = useRef<Record<string, HTMLElement | null>>({});

  // Business engine state (kept completely separate from animation playback state)
  const [latestEngineState, setLatestEngineState] =
    useState<WorkflowEngineState>(() => createScenarioState('full-story'));

  // Animation timeline state
  const [frames, setFrames] = useState<AnimationFrame[]>([]);
  const [frameIndex, setFrameIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [presentationMode, setPresentationMode] = useState<boolean>(false);

  // Interactive role & inspector state
  const [activeRole, setActiveRole] = useState<UserRole>('HR');
  const [activeManagerName, setActiveManagerName] =
    useState<string>('Priya Sharma');
  const [selectedEmployeeOverride, setSelectedEmployeeOverride] = useState<
    string | null
  >(null);
  const [inspectedComponentId, setInspectedComponentId] = useState<
    string | null
  >(null);

  const registerRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      elementsRef.current[id] = el;
    },
    [],
  );

  const getElement = useCallback((id: string) => {
    return elementsRef.current[id] ?? null;
  }, []);

  const appendRunToTimeline = useCallback(
    (baseState: WorkflowEngineState, overrideDate?: string) => {
      const nextState = runAgentCycle(baseState, overrideDate);
      const newFrames = buildRunAnimationFrames(baseState, nextState);
      return { nextState, newFrames };
    },
    [],
  );

  const resetToScenario = useCallback((scenarioId: ScenarioId) => {
    setIsPlaying(false);
    setLatestEngineState(createScenarioState(scenarioId));
    setFrames([]);
    setFrameIndex(-1);
    setSelectedEmployeeOverride(null);
  }, []);

  const handleSelectScenario = useCallback(
    (scenarioId: ScenarioId) => {
      resetToScenario(scenarioId);
    },
    [resetToScenario],
  );

  const handleReset = useCallback(() => {
    resetToScenario(latestEngineState.scenarioId);
  }, [latestEngineState.scenarioId, resetToScenario]);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    // Resume mid-timeline without re-running business logic
    if (frameIndex >= 0 && frameIndex < frames.length - 1) {
      setIsPlaying(true);
      return;
    }

    // Execute next unrecorded scheduled run once
    if (latestEngineState.runNumber < latestEngineState.runDates.length) {
      const { nextState, newFrames } = appendRunToTimeline(latestEngineState);
      const startIdx = frames.length;
      setLatestEngineState(nextState);
      setFrames((prev) => [...prev, ...newFrames]);
      setFrameIndex(startIdx);
      setIsPlaying(true);
      return;
    }

    // All runs already recorded: replay cached frames without re-executing business actions
    if (frames.length > 0) {
      setFrameIndex(0);
      setIsPlaying(true);
    }
  }, [
    appendRunToTimeline,
    frameIndex,
    frames.length,
    isPlaying,
    latestEngineState,
  ]);

  const handleStepForward = useCallback(() => {
    setIsPlaying(false);

    if (frameIndex < frames.length - 1) {
      setFrameIndex((idx) => idx + 1);
      return;
    }

    if (latestEngineState.runNumber < latestEngineState.runDates.length) {
      const { nextState, newFrames } = appendRunToTimeline(latestEngineState);
      const startIdx = frames.length;
      setLatestEngineState(nextState);
      setFrames((prev) => [...prev, ...newFrames]);
      setFrameIndex(startIdx);
    }
  }, [appendRunToTimeline, frameIndex, frames.length, latestEngineState]);

  const handleStepBack = useCallback(() => {
    setIsPlaying(false);
    setFrameIndex((idx) => (idx > 0 ? idx - 1 : idx));
  }, []);

  const handleRunAgent = useCallback(() => {
    if (!canAccessHrControls(activeRole)) return;

    if (latestEngineState.agentPaused) {
      setIsPlaying(false);
      setFrameIndex(-1);
      setLatestEngineState((prev) => runAgentCycle(prev));
      return;
    }
    const { nextState, newFrames } = appendRunToTimeline(latestEngineState);
    const startIdx = frames.length;
    setLatestEngineState(nextState);
    setFrames((prev) => [...prev, ...newFrames]);
    setFrameIndex(startIdx);
    setIsPlaying(true);
  }, [activeRole, appendRunToTimeline, frames.length, latestEngineState]);

  const handleSelectDateIndex = useCallback(
    (targetIdx: number) => {
      setIsPlaying(false);
      const targetRunNumber = targetIdx + 1;

      // Jump within existing frames if already executed (never re-executes)
      if (targetRunNumber <= latestEngineState.runNumber) {
        const existingIdx = frames.findIndex(
          (f) => f.runNumber === targetRunNumber,
        );
        if (existingIdx >= 0) {
          setFrameIndex(existingIdx);
        }
        return;
      }

      // Compute up to targetRunNumber once and land at targetRunNumber's first frame
      let cursorState = latestEngineState;
      const addedFrames: AnimationFrame[] = [];
      let targetStartOffset = frames.length;

      while (cursorState.runNumber < targetRunNumber) {
        if (cursorState.runNumber + 1 === targetRunNumber) {
          targetStartOffset = frames.length + addedFrames.length;
        }
        const { nextState, newFrames } = appendRunToTimeline(cursorState);
        cursorState = nextState;
        addedFrames.push(...newFrames);
      }

      setLatestEngineState(cursorState);
      setFrames((prev) => [...prev, ...addedFrames]);
      setFrameIndex(targetStartOffset);
    },
    [appendRunToTimeline, frames, latestEngineState],
  );

  // Single auto-advance timer while playing (cleared cleanly on any change/pause)
  useEffect(() => {
    if (!isPlaying) return;

    const intervalMs = Math.round(950 / speed);
    const timer = window.setTimeout(() => {
      if (frameIndex < frames.length - 1) {
        setFrameIndex((idx) => idx + 1);
      } else if (latestEngineState.runNumber < latestEngineState.runDates.length) {
        const { nextState, newFrames } = appendRunToTimeline(latestEngineState);
        const startIdx = frames.length;
        setLatestEngineState(nextState);
        setFrames((prev) => [...prev, ...newFrames]);
        setFrameIndex(startIdx);
      } else {
        setIsPlaying(false);
      }
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [
    appendRunToTimeline,
    frameIndex,
    frames.length,
    isPlaying,
    latestEngineState,
    speed,
  ]);

  const handleSelectEmployee = useCallback((employeeId: string) => {
    setSelectedEmployeeOverride(employeeId);
    setLatestEngineState((prev) => ({
      ...prev,
      selectedEmployeeId: employeeId,
    }));
  }, []);

  const handleSelectRole = useCallback((role: UserRole) => {
    setActiveRole(role);
    setSelectedEmployeeOverride(null);
  }, []);

  const handleSelectManager = useCallback((managerName: string) => {
    setActiveManagerName(managerName);
    setSelectedEmployeeOverride(null);
  }, []);

  const handlePause = useCallback(() => {
    if (!canAccessHrControls(activeRole)) return;
    setIsPlaying(false);
    setLatestEngineState((prev) => toggleAgentPaused(prev, true));
  }, [activeRole]);

  const handleResume = useCallback(() => {
    if (!canAccessHrControls(activeRole)) return;
    setLatestEngineState((prev) => toggleAgentPaused(prev, false));
  }, [activeRole]);

  const handleCorrect = useCallback(() => {
    if (!canAccessHrControls(activeRole)) return;
    setIsPlaying(false);
    setLatestEngineState((prev) => hrCorrectMissingDetails(prev));
    setFrameIndex(-1);
  }, [activeRole]);

  const handleRetry = useCallback(() => {
    if (!canAccessHrControls(activeRole)) return;
    const recoveredBase: WorkflowEngineState = {
      ...latestEngineState,
      failureCounts: Object.fromEntries(
        Object.entries(latestEngineState.failureCounts).map(([k, v]) => [
          k,
          v >= 3 ? 0 : v,
        ]),
      ),
      simulatedFailureEmployeeId: null,
      simulatedMaxFails: 0,
      exceptions: latestEngineState.exceptions.map((ex) =>
        ex.category === 'MAX_RETRIES_EXCEEDED' ? { ...ex, resolved: true } : ex,
      ),
    };
    const nextState = hrRetryFailedActions(latestEngineState);
    const newFrames = buildRunAnimationFrames(recoveredBase, nextState);
    const startIdx = frames.length;
    setLatestEngineState(nextState);
    setFrames((prev) => [...prev, ...newFrames]);
    setFrameIndex(startIdx);
    setIsPlaying(true);
  }, [activeRole, frames.length, latestEngineState]);

  const activeFrame =
    frameIndex >= 0 && frameIndex < frames.length ? frames[frameIndex] : null;

  const baseDisplayedState = activeFrame
    ? activeFrame.stateSnapshot
    : latestEngineState;

  // Enforce RBAC visibility consistently across Dashboard, Employee Pop-up, and Activity Feed
  const visibleEmployees = filterEmployeesByRole(
    baseDisplayedState.employees,
    activeRole,
    activeManagerName,
  );
  const visibleFeed = filterActivityFeedByRole(
    baseDisplayedState.activityFeed,
    baseDisplayedState.employees,
    visibleEmployees,
    activeRole,
  );

  const effectiveSelectedId =
    selectedEmployeeOverride &&
    visibleEmployees.some((e) => e.id === selectedEmployeeOverride)
      ? selectedEmployeeOverride
      : visibleEmployees.some(
            (e) => e.id === baseDisplayedState.selectedEmployeeId,
          )
        ? baseDisplayedState.selectedEmployeeId
        : (visibleEmployees[0]?.id ?? '');

  const isAnimating = activeFrame !== null;
  const activeIds = activeFrame?.activeIds ?? [];
  const actionColor = activeFrame?.actionColor ?? 'neutral';
  const activeRuleText = activeFrame?.activeRuleText ?? null;
  const activeDbTables = activeFrame?.activeDbTables ?? [];
  const activeRunIndex = activeFrame
    ? Math.max(0, activeFrame.runNumber - 1)
    : latestEngineState.runNumber > 0
      ? Math.min(
          latestEngineState.runNumber - 1,
          latestEngineState.runDates.length - 1,
        )
      : 0;

  const inspectedDetail = inspectedComponentId
    ? (COMPONENT_DETAILS[inspectedComponentId] ?? null)
    : null;

  return (
    <div
      className={`min-h-screen bg-[#F8FAFC] text-slate-900 ${
        presentationMode ? 'py-2 px-2 sm:px-4' : 'py-4 px-3 sm:px-6 lg:px-8'
      }`}
    >
      <div
        className={`${
          presentationMode ? 'max-w-[1600px]' : 'max-w-[1440px]'
        } mx-auto space-y-3.5`}
      >
        <HeaderSection presentationMode={presentationMode} />

        <WorkflowControlsBar
          activeScenarioId={latestEngineState.scenarioId}
          activeRole={activeRole}
          activeManagerName={activeManagerName}
          runDates={latestEngineState.runDates}
          activeRunIndex={activeRunIndex}
          completedRunCount={latestEngineState.agentRuns.length}
          runNumber={
            activeFrame ? activeFrame.runNumber : latestEngineState.runNumber
          }
          agentPaused={latestEngineState.agentPaused}
          isPlaying={isPlaying}
          speed={speed}
          frameIndex={frameIndex}
          totalFrames={frames.length}
          stageLabel={activeFrame?.stageLabel ?? 'Idle'}
          caption={
            activeFrame?.caption ??
            'Press Play, Step Forward, or click "Run now" to watch the 15-stage workflow animation. Click any component for details.'
          }
          actionColor={actionColor}
          presentationMode={presentationMode}
          onSelectScenario={handleSelectScenario}
          onSelectRole={handleSelectRole}
          onSelectManager={handleSelectManager}
          onPlayPause={handlePlayPause}
          onStepBack={handleStepBack}
          onStepForward={handleStepForward}
          onReset={handleReset}
          onChangeSpeed={setSpeed}
          onSelectDateIndex={handleSelectDateIndex}
          onTogglePresentation={() => setPresentationMode((p) => !p)}
        />

        {/* Diagram Canvas Container with Framer Motion SVG Overlay */}
        <div ref={containerRef} className="relative space-y-8">
          <Layer1Experience
            registerRef={registerRef}
            employees={visibleEmployees}
            selectedEmployeeId={effectiveSelectedId}
            onSelectEmployee={handleSelectEmployee}
            kpis={baseDisplayedState.kpis}
            activityFeed={visibleFeed}
            runNumber={baseDisplayedState.runNumber}
            agentPaused={latestEngineState.agentPaused}
            activeRole={activeRole}
            onSelectRole={handleSelectRole}
            onRunAgent={handleRunAgent}
            isAnimating={isAnimating}
            activeIds={activeIds}
            actionColor={actionColor}
            successEmployeeIds={activeFrame?.successEmployeeIds ?? []}
            onInspectComponent={setInspectedComponentId}
          />

          {/* Main Grid: Layers 2-5 on left, Layer 6 spanning alongside on right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            <div className="lg:col-span-9 flex flex-col gap-7">
              <Layer2ApiSecurity
                registerRef={registerRef}
                agentPaused={latestEngineState.agentPaused}
                activeRole={activeRole}
                onPause={handlePause}
                onResume={handleResume}
                onCorrect={handleCorrect}
                onRetry={handleRetry}
                isAnimating={isAnimating}
                activeIds={activeIds}
                actionColor={actionColor}
                onInspectComponent={setInspectedComponentId}
              />
              <Layer3Orchestration
                registerRef={registerRef}
                isAnimating={isAnimating}
                activeIds={activeIds}
                actionColor={actionColor}
                activeRuleText={activeRuleText}
                onInspectComponent={setInspectedComponentId}
              />
              <Layer4Services
                registerRef={registerRef}
                isAnimating={isAnimating}
                activeIds={activeIds}
                actionColor={actionColor}
                onInspectComponent={setInspectedComponentId}
              />
              <Layer5Integration
                registerRef={registerRef}
                exceptions={baseDisplayedState.exceptions}
                activeRole={activeRole}
                isAnimating={isAnimating}
                activeIds={activeIds}
                actionColor={actionColor}
                onInspectComponent={setInspectedComponentId}
              />
            </div>

            <div className="lg:col-span-3">
              <Layer6DataState
                registerRef={registerRef}
                state={baseDisplayedState}
                isAnimating={isAnimating}
                activeIds={activeIds}
                actionColor={actionColor}
                activeDbTables={activeDbTables}
                onInspectComponent={setInspectedComponentId}
              />
            </div>
          </div>

          {/* Layer 7 aligned under PMS / HRIS / Email Adapters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-9">
              <div className="xl:w-[77%]">
                <Layer7External
                  registerRef={registerRef}
                  isAnimating={isAnimating}
                  activeIds={activeIds}
                  actionColor={actionColor}
                  onInspectComponent={setInspectedComponentId}
                />
              </div>
            </div>
          </div>

          <ArchitectureConnectors
            containerRef={containerRef}
            getElement={getElement}
            activeFrameId={activeFrame?.id ?? null}
            packetRoute={activeFrame?.packetRoute ?? null}
            actionColor={actionColor}
            speed={speed}
            layoutKey={`${presentationMode}-${activeRole}-${activeManagerName}-${latestEngineState.scenarioId}`}
          />
        </div>

        {!presentationMode && <CrossCuttingFooter />}
      </div>

      <ComponentDetailsPanel
        detail={inspectedDetail}
        onClose={() => setInspectedComponentId(null)}
      />
    </div>
  );
}

export default App;
