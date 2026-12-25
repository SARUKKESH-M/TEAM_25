import React, { useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, Info, X } from 'lucide-react';
import type { ComponentDetailInfo } from '../data/componentDetails';

interface ComponentDetailsPanelProps {
  detail: ComponentDetailInfo | null;
  onClose: () => void;
}

export const ComponentDetailsPanel: React.FC<ComponentDetailsPanelProps> = ({
  detail,
  onClose,
}) => {
  useEffect(() => {
    if (!detail) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detail, onClose]);

  if (!detail) return null;

  return (
    <aside
      role="dialog"
      aria-label={`${detail.title} Details`}
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-96 bg-white border-2 border-[#0F295C] rounded-xl shadow-2xl overflow-hidden"
    >
      <div className="bg-[#0F295C] text-white px-3.5 py-2.5 flex items-start justify-between gap-2">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
            {detail.layer}
          </div>
          <h2 className="text-sm font-extrabold leading-tight mt-0.5 flex items-center gap-1.5">
            <Info className="w-4 h-4 shrink-0 text-blue-300" />
            {detail.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close component details"
          className="text-slate-300 hover:text-white p-1 rounded cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3.5 space-y-3 text-xs">
        <div>
          <div className="text-[10.5px] font-extrabold uppercase tracking-wide text-[#0F295C] mb-1">
            Purpose
          </div>
          <p className="text-slate-700 leading-relaxed">{detail.purpose}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-slate-100">
          <div>
            <div className="text-[10.5px] font-extrabold uppercase tracking-wide text-blue-700 mb-1 flex items-center gap-1">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Inputs
            </div>
            <ul className="space-y-1 text-[11px] text-slate-700">
              {detail.inputs.map((inp) => (
                <li key={inp} className="leading-snug">
                  • {inp}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-[10.5px] font-extrabold uppercase tracking-wide text-emerald-700 mb-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              Outputs
            </div>
            <ul className="space-y-1 text-[11px] text-slate-700">
              {detail.outputs.map((out) => (
                <li key={out} className="leading-snug">
                  • {out}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </aside>
  );
};
