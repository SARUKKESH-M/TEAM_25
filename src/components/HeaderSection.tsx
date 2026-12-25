import React from 'react';

interface HeaderSectionProps {
  presentationMode?: boolean;
}

export const HeaderSection: React.FC<HeaderSectionProps> = ({
  presentationMode = false,
}) => {
  return (
    <header className="space-y-2.5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="leading-none tracking-tight">
            <div className="text-3xl sm:text-4xl font-black text-[#0F295C]">
              SYSTEM
            </div>
            <div className="text-3xl sm:text-4xl font-black text-[#5B4BDB]">
              ARCHITECTURE
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 bg-amber-100 border-[1.5px] border-amber-500 text-amber-900 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-amber-600 inline-block" />
            SIMULATION – SAMPLE DATA
          </span>
        </div>

        <div className="border-[1.5px] border-[#173262] rounded-xl px-4 py-2.5 bg-white shadow-xs max-w-xl">
          <h1 className="text-base sm:text-lg font-extrabold text-[#0F295C] leading-snug">
            Performance Review Cycle Orchestration Agent
          </h1>
          <p className="text-[11.5px] sm:text-xs font-semibold text-slate-600 mt-0.5">
            Automated Daily Reminders • Escalations • HRIS Filing • Full Audit Trail
          </p>
        </div>
      </div>

      {!presentationMode && (
        <>
          <div className="text-[11px] sm:text-xs font-bold text-[#173262] tracking-tight">
            Shared Agent Database • No LLM for Decisions — Configurable Rules Engine • Idempotent • Auditable • Secure
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
            <div className="border-[1.5px] border-amber-500 bg-amber-50/60 rounded-lg px-3 py-1.5 text-[11px] sm:text-xs text-slate-800 flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-amber-700 uppercase tracking-wide">
                FLOW 1
              </span>
              <span className="font-medium">
                Agent runs daily without HR → Scheduler → Observe → Reason → Decide → Act → Log
              </span>
            </div>

            <div className="border-[1.5px] border-blue-600 bg-blue-50/60 rounded-lg px-3 py-1.5 text-[11px] sm:text-xs text-slate-800 flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-blue-700 uppercase tracking-wide">
                FLOW 2
              </span>
              <span className="font-medium">
                Dashboard when user opens it → reads Shared Agent Database through FastAPI
              </span>
            </div>
          </div>
        </>
      )}
    </header>
  );
};
