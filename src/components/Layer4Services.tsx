import React from 'react';
import { LayerBadgeSidebar } from './LayerBadgeSidebar';
import { LAYER_4_SERVICES } from '../data/architectureData';
import {
  type AnimationHighlightProps,
  getNodeHighlightClass,
} from '../engine/highlightStyles';

interface Layer4ServicesProps extends AnimationHighlightProps {
  registerRef: (id: string) => (el: HTMLElement | null) => void;
}

export const Layer4Services: React.FC<Layer4ServicesProps> = ({
  registerRef,
  isAnimating = false,
  activeIds = [],
  actionColor = 'neutral',
  onInspectComponent,
}) => {
  return (
    <section
      ref={registerRef('layer-4')}
      className="border-2 border-[#E67E22] rounded-xl bg-white flex flex-col lg:flex-row overflow-hidden shadow-xs"
    >
      <LayerBadgeSidebar
        layerNumber={4}
        title="ACTION AND BUSINESS SERVICES LAYER"
        subtitle="What the agent does"
        bgClass="bg-[#E67E22]"
      />

      <div className="flex-1 p-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2 h-full">
          {LAYER_4_SERVICES.map((service) => {
            const nodeId = `l4-${service.id}`;
            return (
              <div
                key={service.id}
                ref={registerRef(nodeId)}
                onClick={() => onInspectComponent?.(nodeId)}
                className={`border-[1.5px] border-amber-500 rounded-lg p-2 bg-white flex flex-col cursor-pointer ${getNodeHighlightClass(
                  nodeId,
                  isAnimating,
                  activeIds,
                  actionColor,
                )}`}
              >
                <div className="text-xs font-extrabold text-[#C25E00] leading-tight mb-1.5">
                  {service.title}
                </div>
                <div className="space-y-0.5 text-[10px] leading-snug text-slate-700">
                  {service.items.map((item) => (
                    <div key={item}>{item}</div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
