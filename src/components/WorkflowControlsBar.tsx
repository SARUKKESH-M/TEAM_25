import React from 'react';
import {
  Calendar,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { SCENARIO_DEFINITIONS } from '../data/architectureData';
import { getActionBadgeClass } from '../engine/highlightStyles';
import {
  USER_ROLE_OPTIONS,
  type UserRole,
} from '../engine/roleVisibility';
import { formatShortDate } from '../engine/workflowEngine';
import type { ActionColor } from '../engine/animationTimeline';
import type { ScenarioId } from '../engine/types';

export type PlaybackSpeed = 0.5 | 1 | 2;

const MANAGER_TEAMS = ['Priya Sharma', 'Rohan Verma', 'Meena Nair'] as const;

interface WorkflowControlsBarProps {
  activeScenarioId: ScenarioId;
  activeRole: UserRole;
  activeManagerName: string;
  runDates: string[];
  activeRunIndex: number;
  completedRunCount: number;
  runNumber: number;
  agentPaused: boolean;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  frameIndex: number;
  totalFrames: number;
  stageLabel: string;
  caption: string;
  actionColor: ActionColor;
  presentationMode: boolean;
  onSelectScenario: (id: ScenarioId) => void;
  onSelectRole: (role: UserRole) => void;
  onSelectManager: (managerName: string) => void;
  onPlayPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onChangeSpeed: (speed: PlaybackSpeed) => void;
  onSelectDateIndex: (index: number) => void;
  onTogglePresentation: () => void;
}

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 2];

export const WorkflowControlsBar: React.FC<WorkflowControlsBarProps> = ({
  activeScenarioId,
  activeRole,
  activeManagerName,
  runDates,
  activeRunIndex,
  completedRunCount,
  runNumber,
  agentPaused,
  isPlaying,
  speed,
  frameIndex,
  totalFrames,
  stageLabel,
  caption,
  actionColor,
  presentationMode,
  onSelectScenario,
  onSelectRole,
  onSelectManager,
  onPlayPause,
  onStepBack,
  onStepForward,
  onReset,
  onChangeSpeed,
  onSelectDateIndex,
  onTogglePresentation,
}) => {
  const canStepBack = frameIndex > 0;

  return (
    <div className="space-y-2">
      {/* Main Control Strip */}
      <div className="border-[1.5px] border-slate-300 bg-white rounded-xl px-3 py-2 space-y-2 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Seven Scenarios */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-[#0F295C] uppercase tracking-wide mr-1">
              Scenarios:
            </span>
            {SCENARIO_DEFINITIONS.map((scenario) => {
              const isActive = scenario.id === activeScenarioId;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => onSelectScenario(scenario.id)}
                  title={scenario.description}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0F295C] text-white border-[#0F295C]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {scenario.label}
                </button>
              );
            })}
          </div>

          {/* Role Switcher + Presentation Mode */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 bg-slate-50 border border-slate-200 rounded-md px-2 py-0.5">
              <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-[#0F295C] mr-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-violet-600" />
                Role:
              </span>
              {USER_ROLE_OPTIONS.map((opt) => {
                const isActive = activeRole === opt.role;
                return (
                  <button
                    key={opt.role}
                    type="button"
                    onClick={() => onSelectRole(opt.role)}
                    title={opt.description}
                    className={`text-[10.5px] font-bold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                      isActive
                        ? opt.role === 'HR'
                          ? 'bg-rose-600 text-white'
                          : opt.role === 'HRBP'
                            ? 'bg-violet-600 text-white'
                            : 'bg-emerald-600 text-white'
                        : 'text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}

              {activeRole === 'Manager' && (
                <select
                  aria-label="Active Manager Team"
                  value={activeManagerName}
                  onChange={(e) => onSelectManager(e.target.value)}
                  className="ml-1 text-[10.5px] font-bold text-emerald-900 bg-emerald-50 border border-emerald-300 rounded px-1.5 py-0.5 cursor-pointer"
                >
                  {MANAGER_TEAMS.map((mgr) => (
                    <option key={mgr} value={mgr}>
                      {mgr}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={onTogglePresentation}
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
                presentationMode
                  ? 'bg-[#5B4BDB] text-white border-[#5B4BDB]'
                  : 'bg-slate-50 text-[#0F295C] border-slate-300 hover:bg-slate-100'
              }`}
            >
              {presentationMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  Exit Presentation
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  Presentation Mode
                </>
              )}
            </button>
          </div>
        </div>

        {/* Playback Controls + Speed + Clickable Date Timeline */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onPlayPause}
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-md border cursor-pointer transition-colors ${
                isPlaying
                  ? 'bg-amber-600 text-white border-amber-600 hover:bg-amber-700'
                  : 'bg-[#1D64D8] text-white border-[#1D64D8] hover:bg-blue-700'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Play
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onStepBack}
              disabled={!canStepBack}
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" />
              Step Back
            </button>

            <button
              type="button"
              onClick={onStepForward}
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Step Forward
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            {/* Speed Selector */}
            <div className="inline-flex items-center rounded-md border border-slate-300 overflow-hidden ml-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeSpeed(s)}
                  className={`text-[11px] font-bold px-2 py-1 cursor-pointer transition-colors ${
                    speed === s
                      ? 'bg-[#0F295C] text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* Clickable Date Timeline */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 mr-0.5">
              <Calendar className="w-3.5 h-3.5 text-[#0F295C]" />
              Timeline:
            </span>
            {runDates.map((date, idx) => {
              const isCompleted = idx < completedRunCount;
              const isCurrent = idx === activeRunIndex;
              return (
                <button
                  key={`${date}-${idx}`}
                  type="button"
                  onClick={() => onSelectDateIndex(idx)}
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full border cursor-pointer transition-colors ${
                    isCurrent
                      ? 'bg-blue-600 text-white border-blue-600'
                      : isCompleted
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-400 hover:bg-emerald-100'
                        : 'bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {`R${idx + 1}: ${formatShortDate(date)}`}
                </button>
              );
            })}

            <span className="bg-slate-100 border border-slate-200 text-[#0F295C] text-[11px] font-bold px-2 py-0.5 rounded">
              Run #{runNumber}
            </span>
            {agentPaused && (
              <span className="bg-amber-100 border border-amber-400 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded">
                HR Paused
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Caption Bar */}
      <div
        className={`rounded-xl border-[1.5px] border-[#0F295C]/25 bg-[#0F295C] text-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shadow-xs ${
          presentationMode ? 'py-3 px-4' : ''
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`text-[11px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full ${getActionBadgeClass(
              actionColor,
            )}`}
          >
            {stageLabel}
          </span>
          <span
            className={`font-semibold text-slate-100 ${
              presentationMode ? 'text-sm sm:text-base' : 'text-xs'
            }`}
          >
            {caption}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300 shrink-0">
          <span className="text-slate-200">
            Role: {activeRole}
            {activeRole === 'Manager' ? ` (${activeManagerName})` : ''}
          </span>
          <span>•</span>
          <span>
            {totalFrames > 0 && frameIndex >= 0
              ? `Step ${frameIndex + 1} / ${totalFrames}`
              : 'Ready'}
          </span>
        </div>
      </div>
    </div>
  );
};
