import React from 'react';
import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { LayerBadgeSidebar } from './LayerBadgeSidebar';
import { LAYER_5_ADAPTERS } from '../data/architectureData';
import {
  type AnimationHighlightProps,
  getNodeHighlightClass,
} from '../engine/highlightStyles';
import { canAccessHrControls, type UserRole } from '../engine/roleVisibility';
import type { ExceptionQueueItem } from '../engine/types';

interface Layer5IntegrationProps extends AnimationHighlightProps {
  registerRef: (id: string) => (el: HTMLElement | null) => void;
  exceptions: ExceptionQueueItem[];
  activeRole: UserRole;
}

export const Layer5Integration: React.FC<Layer5IntegrationProps> = ({
  registerRef,
  exceptions,
  activeRole,
  isAnimating = false,
  activeIds = [],
  actionColor = 'neutral',
  onInspectComponent,
}) => {
  const isHr = canAccessHrControls(activeRole);
  const openExceptions = exceptions.filter((ex) => !ex.resolved);

  return (
    <section
      ref={registerRef('layer-5')}
      className="border-2 border-[#0F9D8A] rounded-xl bg-white flex flex-col lg:flex-row overflow-hidden shadow-xs"
    >
      <LayerBadgeSidebar
        layerNumber={5}
        title="INTEGRATION AND ADAPTER LAYER"
        subtitle="Safe translation"
        bgClass="bg-[#0F9D8A]"
      />

      <div className="flex-1 p-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 h-full">
          {LAYER_5_ADAPTERS.map((adapter) => {
            const isException = adapter.variant === 'exception';
            const nodeId = `l5-${adapter.id}`;
            const isEmailActive =
              adapter.id === 'email-adapter' &&
              isAnimating &&
              activeIds.includes(nodeId) &&
              actionColor === 'blue';

            return (
              <div
                key={adapter.id}
                ref={registerRef(nodeId)}
                onClick={() => onInspectComponent?.(nodeId)}
                className={`${
                  isException
                    ? 'border-[1.5px] border-amber-500 bg-amber-50/60 rounded-lg p-2.5 flex flex-col justify-between'
                    : 'border-[1.5px] border-[#0F9D8A] bg-white rounded-lg p-2.5 flex flex-col justify-between'
                } cursor-pointer ${getNodeHighlightClass(
                  nodeId,
                  isAnimating,
                  activeIds,
                  actionColor,
                )}`}
              >
                <div>
                  <div
                    className={
                      isException
                        ? 'text-xs font-extrabold text-amber-800 leading-tight mb-1.5 flex items-center justify-between'
                        : 'text-xs font-extrabold text-[#0B7C6D] leading-tight mb-1.5 flex items-center justify-between'
                    }
                  >
                    <span>{adapter.title}</span>
                    {isException && isHr && openExceptions.length > 0 && (
                      <span className="bg-rose-600 text-white text-[9.5px] font-bold px-1.5 py-0.5 rounded-full">
                        {openExceptions.length}
                      </span>
                    )}
                    {isEmailActive && (
                      <motion.span
                        initial={{ scale: 0.7, y: -3 }}
                        animate={{ scale: 1, y: 0 }}
                        className="inline-flex items-center gap-1 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                      >
                        <Mail className="w-2.5 h-2.5" />
                        Email
                      </motion.span>
                    )}
                  </div>
                  <div className="space-y-0.5 text-[10.5px] leading-snug text-slate-700">
                    {adapter.items.map((item) => (
                      <div key={item}>{item}</div>
                    ))}
                  </div>
                </div>

                {isException && isHr && openExceptions.length > 0 && (
                  <div className="mt-1.5 pt-1 border-t border-amber-300 text-[9.5px] text-rose-700 font-semibold space-y-0.5">
                    {openExceptions.slice(0, 2).map((ex) => (
                      <div key={ex.id} className="truncate" title={ex.message}>
                        • {ex.employeeName}:{' '}
                        {ex.category === 'MISSING_DETAILS'
                          ? 'Invalid mapping'
                          : '3x failed'}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
