import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Mail } from 'lucide-react';
import { LayerBadgeSidebar } from './LayerBadgeSidebar';
import { LAYER_7_SYSTEMS } from '../data/architectureData';
import {
  type AnimationHighlightProps,
  getNodeHighlightClass,
} from '../engine/highlightStyles';

interface Layer7ExternalProps extends AnimationHighlightProps {
  registerRef: (id: string) => (el: HTMLElement | null) => void;
}

export const Layer7External: React.FC<Layer7ExternalProps> = ({
  registerRef,
  isAnimating = false,
  activeIds = [],
  actionColor = 'neutral',
  onInspectComponent,
}) => {
  return (
    <section
      ref={registerRef('layer-7')}
      className="border-2 border-[#0D2C5D] rounded-xl bg-white flex flex-col lg:flex-row overflow-hidden shadow-xs"
    >
      <LayerBadgeSidebar
        layerNumber={7}
        title="EXTERNAL SYSTEMS LAYER"
        subtitle="Outside our app"
        bgClass="bg-[#0D2C5D]"
      />

      <div className="flex-1 p-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 h-full">
          {LAYER_7_SYSTEMS.map((sys) => {
            const nodeId = `l7-${sys.id}`;
            const isNodeActive = isAnimating && activeIds.includes(nodeId);
            const showEnvelope =
              sys.id === 'email-smtp' &&
              isNodeActive &&
              actionColor === 'blue';
            const showHrisSuccess =
              sys.id === 'hris-simulated' &&
              isNodeActive &&
              actionColor === 'green';

            return (
              <div
                key={sys.id}
                ref={registerRef(nodeId)}
                onClick={() => onInspectComponent?.(nodeId)}
                className={`border-[1.5px] border-[#0D2C5D] rounded-lg p-2.5 bg-white flex flex-col justify-between cursor-pointer ${getNodeHighlightClass(
                  nodeId,
                  isAnimating,
                  activeIds,
                  actionColor,
                )}`}
              >
                <div>
                  <div className="text-xs font-extrabold text-[#0D2C5D] leading-tight mb-1 flex items-center justify-between gap-1">
                    <span>{sys.title}</span>
                    {showEnvelope && (
                      <motion.span
                        initial={{ scale: 0.7, rotate: -8 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="inline-flex items-center gap-1 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                      >
                        <Mail className="w-2.5 h-2.5" />
                        Sent
                      </motion.span>
                    )}
                    {showHrisSuccess && (
                      <motion.span
                        initial={{ scale: 0.7 }}
                        animate={{ scale: 1 }}
                        className="inline-flex items-center gap-1 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Filed
                      </motion.span>
                    )}
                  </div>
                  <div className="space-y-0.5 text-[10.5px] leading-snug text-slate-700">
                    {sys.items.map((item) => (
                      <div key={item}>{item}</div>
                    ))}
                  </div>
                </div>

                <div className="mt-2 text-[10px] font-bold text-[#0D2C5D] tracking-wide">
                  {sys.accessBadge}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
