import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Lock } from 'lucide-react';
import { LayerBadgeSidebar } from './LayerBadgeSidebar';
import { USER_ROLES } from '../data/architectureData';
import { deriveEmployeeDisplayStatus } from '../engine/decisionRules';
import {
  type AnimationHighlightProps,
  getNodeHighlightClass,
} from '../engine/highlightStyles';
import { canAccessHrControls, type UserRole } from '../engine/roleVisibility';
import type {
  ActivityFeedItem,
  EmployeeReviewRecord,
  KpiMetrics,
} from '../engine/types';

interface Layer1ExperienceProps extends AnimationHighlightProps {
  registerRef: (id: string) => (el: HTMLElement | null) => void;
  employees: EmployeeReviewRecord[];
  selectedEmployeeId: string;
  onSelectEmployee: (id: string) => void;
  kpis: KpiMetrics;
  activityFeed: ActivityFeedItem[];
  runNumber: number;
  agentPaused: boolean;
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  onRunAgent: () => void;
}

const ROLE_BY_LABEL: Record<string, UserRole> = {
  'HR • Full access': 'HR',
  'HRBP • Assigned only': 'HRBP',
  'Manager • Own team only': 'Manager',
};

export const Layer1Experience: React.FC<Layer1ExperienceProps> = ({
  registerRef,
  employees,
  selectedEmployeeId,
  onSelectEmployee,
  kpis,
  activityFeed,
  runNumber,
  agentPaused,
  activeRole,
  onSelectRole,
  onRunAgent,
  isAnimating = false,
  activeIds = [],
  actionColor = 'neutral',
  successEmployeeIds = [],
  onInspectComponent,
}) => {
  const selectedEmployee =
    employees.find((e) => e.id === selectedEmployeeId) ?? employees[0];
  const isHr = canAccessHrControls(activeRole);

  const kpiCards = [
    { label: 'On-Time %', value: `${kpis.onTimePct}%`, bgClass: 'bg-blue-600 text-white' },
    { label: 'Cycle Time', value: `${kpis.cycleTimeDays} days`, bgClass: 'bg-violet-600 text-white' },
    { label: 'Error Rate', value: `${kpis.errorRatePct}%`, bgClass: 'bg-rose-600 text-white' },
  ];

  const scopeLabel =
    activeRole === 'HR'
      ? runNumber > 0
        ? `Run #${runNumber}`
        : 'Active'
      : activeRole === 'HRBP'
        ? `Assigned (${employees.length})`
        : `Team (${employees.length})`;

  return (
    <section
      ref={registerRef('layer-1')}
      className="border-2 border-[#1D64D8] rounded-xl bg-white flex flex-col lg:flex-row overflow-hidden shadow-xs"
    >
      <LayerBadgeSidebar
        layerNumber={1}
        title="USER AND EXPERIENCE LAYER"
        subtitle="Who uses it + what they see"
        bgClass="bg-[#1D64D8]"
      />

      <div className="flex-1 p-3 space-y-2.5">
        {/* Top User Roles Bar (Interactive Role Switcher) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-[#0F295C]">Users:</span>
            {USER_ROLES.map((role) => {
              const roleValue = ROLE_BY_LABEL[role.label] ?? 'HR';
              const isSelectedRole = activeRole === roleValue;
              return (
                <button
                  key={role.label}
                  type="button"
                  onClick={() => onSelectRole(roleValue)}
                  className={`${role.bgClass} text-[11px] font-bold px-3 py-0.5 rounded-full cursor-pointer transition-all ${
                    isSelectedRole
                      ? 'ring-2 ring-offset-1 ring-[#0F295C] scale-[1.03]'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  {role.label}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] font-bold text-slate-600">
            React + Tailwind
          </span>
        </div>

        {/* 3 Dashboard Screens + Manual Run Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-2.5">
          {/* Screen 1 */}
          <div
            ref={registerRef('screen-1')}
            onClick={() => onInspectComponent?.('screen-1')}
            className={`xl:col-span-4 border-[1.5px] border-blue-500 rounded-lg p-2.5 bg-white flex flex-col justify-between cursor-pointer ${getNodeHighlightClass(
              'screen-1',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            <div>
              <div className="flex items-center justify-between gap-1.5 mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-blue-700">
                    Screen 1
                  </span>
                  <span className="text-xs font-bold text-[#0F295C]">
                    Cycle Dashboard
                  </span>
                </div>
                <span className="text-[9.5px] font-bold text-slate-500">
                  {activeRole} View
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 items-center mb-2.5">
                {kpiCards.map((kpi) => (
                  <div
                    key={kpi.label}
                    className={`${kpi.bgClass} rounded-md px-1.5 py-1.5 text-center`}
                  >
                    <div className="text-[9px] font-semibold opacity-95 leading-tight">
                      {kpi.label}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold leading-tight mt-0.5">
                      {kpi.value}
                    </div>
                  </div>
                ))}
                <div className="text-center leading-tight">
                  <div className="text-[10px] font-bold text-slate-600">
                    All Cycles
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500">
                    {scopeLabel}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[10px] text-left border-collapse">
                  <thead>
                    <tr className="text-slate-700 border-b border-slate-200">
                      <th className="py-1 pr-1.5 font-bold">Employee</th>
                      <th className="py-1 pr-1.5 font-bold">Manager</th>
                      <th className="py-1 pr-1.5 font-bold">Status</th>
                      <th className="py-1 font-bold text-right">Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {employees.map((emp) => {
                      const isSelected = emp.id === selectedEmployee?.id;
                      return (
                        <tr
                          key={emp.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectEmployee(emp.id);
                          }}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-blue-50/90' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-1 pr-1.5 font-medium whitespace-nowrap">
                            {emp.name}
                          </td>
                          <td className="py-1 pr-1.5 whitespace-nowrap">
                            {emp.managerName}
                          </td>
                          <td className="py-1 pr-1.5 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1">
                              {(emp.hrisRecordId ||
                                successEmployeeIds.includes(emp.id)) && (
                                <CheckCircle2
                                  className={`w-3 h-3 text-emerald-600 shrink-0 ${
                                    successEmployeeIds.includes(emp.id)
                                      ? 'animate-pulse'
                                      : ''
                                  }`}
                                />
                              )}
                              {deriveEmployeeDisplayStatus(emp)}
                            </span>
                          </td>
                          <td className="py-1 text-right whitespace-nowrap">
                            {emp.dueDisplay}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Screen 2 */}
          <div
            ref={registerRef('screen-2')}
            onClick={() => onInspectComponent?.('screen-2')}
            className={`xl:col-span-3 border-[1.5px] border-indigo-500 rounded-lg p-2.5 bg-white flex flex-col justify-between cursor-pointer ${getNodeHighlightClass(
              'screen-2',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            {selectedEmployee ? (
              <>
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="text-xs font-extrabold text-indigo-700">
                      Screen 2
                    </span>
                    <span className="text-xs font-bold text-[#0F295C]">
                      Employee Pop-up
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-extrabold text-[11px] flex items-center justify-center shrink-0">
                      {selectedEmployee.initials}
                    </div>
                    <span className="text-xs font-extrabold text-[#0F295C]">
                      {selectedEmployee.name}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-2">
                    <span
                      className={
                        selectedEmployee.selfStatus === 'Done'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full'
                          : 'bg-amber-50 text-amber-800 border border-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full'
                      }
                    >
                      Self{' '}
                      {selectedEmployee.selfStatus === 'Done'
                        ? 'Submitted'
                        : 'Pending'}
                    </span>
                    <span
                      className={
                        selectedEmployee.managerStatus === 'Done'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full'
                          : 'bg-amber-50 text-amber-800 border border-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full'
                      }
                    >
                      Manager{' '}
                      {selectedEmployee.managerStatus === 'Done'
                        ? 'Submitted'
                        : 'Pending'}
                    </span>
                  </div>

                  <div className="text-[10.5px] leading-snug text-slate-700 mb-2">
                    <div className="font-bold text-[#0F295C] mb-0.5">History</div>
                    {selectedEmployee.reminderHistory.length === 0 ? (
                      <div className="text-slate-500 italic">
                        No reminders or escalations yet
                      </div>
                    ) : (
                      selectedEmployee.reminderHistory.map((entry, idx) => (
                        <div key={`${entry.date}-${entry.stage}-${idx}`}>
                          {entry.label}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {selectedEmployee.hrisRecordId ? (
                  <motion.div
                    initial={{ scale: 0.94, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                    className={
                      selectedEmployee.filedLate
                        ? 'border border-amber-400 bg-amber-50 text-amber-800 text-[10.5px] font-bold text-center py-1 px-2 rounded-md inline-flex items-center justify-center gap-1'
                        : 'border border-emerald-500 bg-emerald-50 text-emerald-800 text-[10.5px] font-bold text-center py-1 px-2 rounded-md inline-flex items-center justify-center gap-1'
                    }
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      HRIS Filed{selectedEmployee.filedLate ? ' (Late)' : ''}:{' '}
                      {selectedEmployee.hrisRecordId}
                    </span>
                  </motion.div>
                ) : (
                  <div className="border border-rose-400 bg-rose-50 text-rose-700 text-[10.5px] font-bold text-center py-1 px-2 rounded-md">
                    HRIS Record Not Filed
                  </div>
                )}
              </>
            ) : (
              <div className="text-xs text-slate-500">
                No employees in current role scope.
              </div>
            )}
          </div>

          {/* Screen 3 */}
          <div
            ref={registerRef('screen-3')}
            onClick={() => onInspectComponent?.('screen-3')}
            className={`xl:col-span-3 border-[1.5px] border-sky-400 rounded-lg p-2.5 bg-white cursor-pointer ${getNodeHighlightClass(
              'screen-3',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-xs font-extrabold text-sky-700">
                Screen 3
              </span>
              <span className="text-xs font-bold text-[#0F295C]">
                Activity Feed
              </span>
            </div>

            <div className="space-y-1.5 text-[10.5px] leading-tight max-h-40 overflow-y-auto pr-1">
              {activityFeed.length === 0 ? (
                <div className="text-slate-500 italic">
                  No activity in {activeRole} scope yet
                </div>
              ) : (
                activityFeed.slice(0, 5).map((item) => (
                  <div key={item.id}>
                    <div className="font-bold text-[#0F295C]">{item.title}</div>
                    <div className="text-slate-600">{item.detail}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Manual Run Agent Now */}
          <div
            ref={registerRef('manual-run')}
            onClick={() => onInspectComponent?.('manual-run')}
            className={`xl:col-span-2 border-[1.5px] border-amber-500 bg-amber-50/70 rounded-lg p-2.5 flex flex-col justify-between text-center cursor-pointer ${getNodeHighlightClass(
              'manual-run',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-amber-800 leading-tight">
                Manual Run
                <br />
                Agent Now
              </div>
              <div className="text-[10.5px] font-semibold text-slate-700">
                HR only
              </div>
              <div className="text-[10px] text-slate-600 leading-snug">
                For demo / testing purposes
              </div>
            </div>

            <button
              type="button"
              disabled={!isHr}
              onClick={(e) => {
                e.stopPropagation();
                onRunAgent();
              }}
              title={
                isHr
                  ? 'Trigger manual agent run'
                  : 'Restricted to HR role only'
              }
              className="mt-3 pt-1.5 pb-1 px-2 border-t border-amber-300/80 bg-amber-100/70 hover:bg-amber-200/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-b text-xs font-extrabold text-amber-800 cursor-pointer transition-colors inline-flex items-center justify-center gap-1"
            >
              {!isHr && <Lock className="w-3 h-3" />}
              {!isHr ? 'HR only' : agentPaused ? 'Paused' : 'Run now'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
