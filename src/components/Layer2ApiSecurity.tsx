import React from 'react';
import { LayerBadgeSidebar } from './LayerBadgeSidebar';
import { LAYER_2_CARDS } from '../data/architectureData';
import {
  type AnimationHighlightProps,
  getNodeHighlightClass,
} from '../engine/highlightStyles';
import { canAccessHrControls, type UserRole } from '../engine/roleVisibility';

interface Layer2ApiSecurityProps extends AnimationHighlightProps {
  registerRef: (id: string) => (el: HTMLElement | null) => void;
  agentPaused: boolean;
  activeRole: UserRole;
  onPause: () => void;
  onResume: () => void;
  onCorrect: () => void;
  onRetry: () => void;
}

export const Layer2ApiSecurity: React.FC<Layer2ApiSecurityProps> = ({
  registerRef,
  agentPaused,
  activeRole,
  onPause,
  onResume,
  onCorrect,
  onRetry,
  isAnimating = false,
  activeIds = [],
  actionColor = 'neutral',
  onInspectComponent,
}) => {
  const isHr = canAccessHrControls(activeRole);
  const hrActionMap: Record<string, () => void> = {
    Pause: onPause,
    Resume: onResume,
    Correct: onCorrect,
    Retry: onRetry,
  };

  return (
    <section
      ref={registerRef('layer-2')}
      className="border-2 border-[#7E22CE] rounded-xl bg-white flex flex-col lg:flex-row overflow-hidden shadow-xs"
    >
      <LayerBadgeSidebar
        layerNumber={2}
        title="API AND SECURITY LAYER"
        subtitle="Secure entry point"
        bgClass="bg-[#7E22CE]"
      />

      <div className="flex-1 p-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2 h-full">
          {LAYER_2_CARDS.map((card) => {
            const nodeId = `l2-${card.id}`;
            return (
              <div
                key={card.id}
                ref={registerRef(nodeId)}
                onClick={() => onInspectComponent?.(nodeId)}
                className={`border-[1.5px] border-purple-500 rounded-lg p-2 bg-white flex flex-col cursor-pointer ${getNodeHighlightClass(
                  nodeId,
                  isAnimating,
                  activeIds,
                  actionColor,
                )}`}
              >
                <div className="text-xs font-extrabold text-[#6B21A8] leading-tight mb-1">
                  {card.title}
                </div>
                <div className="space-y-0.5 text-[10px] leading-snug text-slate-700">
                  {card.id === 'hr-controls'
                    ? card.items.map((item) => {
                        const isActivePause = item === 'Pause' && agentPaused;
                        return (
                          <div key={item}>
                            <button
                              type="button"
                              disabled={!isHr}
                              title={
                                isHr
                                  ? `HR Control: ${item}`
                                  : 'Restricted to HR role only'
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                hrActionMap[item]?.();
                              }}
                              className={`text-left hover:text-purple-700 hover:underline disabled:opacity-45 disabled:cursor-not-allowed disabled:no-underline cursor-pointer ${
                                isActivePause ? 'font-bold text-amber-700' : ''
                              }`}
                            >
                              {item}
                            </button>
                          </div>
                        );
                      })
                    : card.items.map((item) => <div key={item}>{item}</div>)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
