import React from 'react';
import { LAYER_6_METADATA, POSTGRES_TABLES } from '../data/architectureData';
import {
  type AnimationHighlightProps,
  getNodeHighlightClass,
} from '../engine/highlightStyles';
import type { WorkflowEngineState } from '../engine/types';

interface Layer6DataStateProps extends AnimationHighlightProps {
  registerRef: (id: string) => (el: HTMLElement | null) => void;
  state: WorkflowEngineState;
}

export const Layer6DataState: React.FC<Layer6DataStateProps> = ({
  registerRef,
  state,
  isAnimating = false,
  activeIds = [],
  actionColor = 'neutral',
  activeDbTables = [],
  onInspectComponent,
}) => {
  const tableCounts: Record<string, number> = {
    Employees: state.employees.length,
    'Review Cycles': 1,
    Reviews: state.employees.length,
    Reminders: state.reminders.length,
    Escalations: state.escalations.length,
    'HRIS Filings': state.hrisFilings.length,
    'Action Logs': state.actionLogs.length,
    'Agent Runs': state.agentRuns.length,
  };

  const totalFailures = Object.values(state.failureCounts).reduce(
    (sum, n) => sum + n,
    0,
  );

  return (
    <aside
      ref={registerRef('layer-6')}
      onClick={() => onInspectComponent?.('layer-6')}
      className={`border-2 border-[#0B2A5B] rounded-xl bg-white overflow-hidden flex flex-col h-full shadow-xs cursor-pointer ${getNodeHighlightClass(
        'layer-6',
        isAnimating,
        activeIds,
        actionColor,
      )}`}
    >
      {/* Top Dark Navy Header */}
      <div className="bg-[#0B2A5B] text-white px-3.5 py-3 flex items-start gap-3">
        <span className="text-2xl font-extrabold leading-none">6</span>
        <div className="text-[11px] font-extrabold uppercase tracking-wide leading-tight">
          LAYER 6
          <br />
          DATA AND STATE
          <br />
          LAYER
        </div>
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2.5">
          <div className="text-center">
            <div className="text-xs font-extrabold text-[#0B2A5B]">
              Shared Agent Database
            </div>
            <div className="text-[9.5px] font-bold text-slate-600 tracking-wide mt-0.5">
              ARROWS = READ / WRITE
            </div>
          </div>

          {/* 8 PostgreSQL Tables */}
          <div className="space-y-1.5">
            {POSTGRES_TABLES.map((table) => {
              const isTableActive =
                isAnimating && activeDbTables.includes(table);
              return (
                <div
                  key={table}
                  className={`border rounded-md px-2.5 py-1.5 text-[11px] font-semibold flex items-center justify-between transition-colors ${
                    isTableActive
                      ? 'border-blue-500 bg-blue-50 text-blue-950 font-bold'
                      : 'border-slate-300 text-[#0F295C] bg-white shadow-[0_1px_1px_rgba(15,41,92,0.03)]'
                  }`}
                >
                  <span>{table}</span>
                  <span className="text-[10px] font-bold text-slate-500">
                    {tableCounts[table] ?? 0}
                  </span>
                </div>
              );
            })}
          </div>

          {/* State, Config, Audit, Seed */}
          <div className="space-y-2 pt-1 text-[10.5px] leading-snug">
            {LAYER_6_METADATA.map((item) => {
              const isMetaActive =
                isAnimating && activeDbTables.includes(item.title);
              return (
                <div
                  key={item.title}
                  className={
                    isMetaActive
                      ? 'bg-amber-50 rounded px-1.5 py-0.5 border border-amber-300'
                      : ''
                  }
                >
                  <div className="font-extrabold text-[#0B2A5B] flex items-center justify-between">
                    <span>{item.title}</span>
                    {item.title === 'Workflow State' && totalFailures > 0 && (
                      <span className="text-[9.5px] font-bold text-rose-600">
                        Failures: {totalFailures}
                      </span>
                    )}
                    {item.title === 'Audit Log' && state.auditLogs.length > 0 && (
                      <span className="text-[9.5px] font-bold text-slate-500">
                        {state.auditLogs.length} entries
                      </span>
                    )}
                  </div>
                  {item.subtitle && (
                    <div className="text-slate-600 whitespace-pre-line text-[10px]">
                      {item.subtitle}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Privacy Box */}
        <div className="border-[1.5px] border-emerald-500 bg-emerald-50/70 rounded-lg p-2.5 text-[10.5px] leading-snug">
          <div className="font-extrabold text-emerald-900">Privacy:</div>
          <div className="text-emerald-950/90 mt-0.5">
            Only status &amp; metadata — No appraisal text stored
          </div>
        </div>
      </div>
    </aside>
  );
};
