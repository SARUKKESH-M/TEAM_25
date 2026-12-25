import React from 'react';
import { CROSS_CUTTING_ITEMS } from '../data/architectureData';

export const CrossCuttingFooter: React.FC = () => {
  return (
    <div className="space-y-3 pt-1">
      <section className="bg-[#0B2552] text-white rounded-xl px-4 py-3.5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-start">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wide leading-tight">
              CROSS-CUTTING
              <br />
              RELIABILITY • SECURITY • OBSERVABILITY
            </div>
            <div className="text-[10.5px] text-slate-300 font-medium">
              Applies to all layers
            </div>
          </div>

          {CROSS_CUTTING_ITEMS.map((item) => (
            <div key={item.title} className="space-y-1">
              <div className="text-[11px] font-extrabold text-white leading-tight">
                {item.title}
              </div>
              <div className="text-[10px] text-slate-200 leading-snug space-y-0.5">
                {item.lines.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center text-[11.5px] font-bold text-[#0F295C] pb-1">
        Performance Review Cycle Orchestration Agent • Daily automation, zero manual follow-ups, complete transparency
      </footer>
    </div>
  );
};
