import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { LayerBadgeSidebar } from './LayerBadgeSidebar';
import {
  LAYER_3_SCHEDULER_CARDS,
  RULES_ENGINE_ITEMS,
} from '../data/architectureData';
import {
  type AnimationHighlightProps,
  getNodeHighlightClass,
  getRuleHighlightClass,
} from '../engine/highlightStyles';

interface Layer3OrchestrationProps extends AnimationHighlightProps {
  registerRef: (id: string) => (el: HTMLElement | null) => void;
}

export const Layer3Orchestration: React.FC<Layer3OrchestrationProps> = ({
  registerRef,
  isAnimating = false,
  activeIds = [],
  actionColor = 'neutral',
  activeRuleText = null,
  onInspectComponent,
}) => {
  return (
    <section
      ref={registerRef('layer-3')}
      className="border-2 border-[#C81E5A] rounded-xl bg-white flex flex-col lg:flex-row overflow-hidden shadow-xs"
    >
      <LayerBadgeSidebar
        layerNumber={3}
        title="AGENT ORCHESTRATION LAYER"
        subtitle="The brain — runs daily, decides who needs what"
        bgClass="bg-[#C81E5A]"
      />

      <div className="flex-1 p-2.5 space-y-2.5">
        {/* Top Row: Scheduler & Worker Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
          {LAYER_3_SCHEDULER_CARDS.map((card) => {
            const nodeId = `l3-${card.id}`;
            return (
              <div
                key={card.id}
                ref={registerRef(nodeId)}
                onClick={() => onInspectComponent?.(nodeId)}
                className={`border-[1.5px] border-rose-500 rounded-lg px-2.5 py-1.5 text-center bg-white flex flex-col justify-center cursor-pointer ${getNodeHighlightClass(
                  nodeId,
                  isAnimating,
                  activeIds,
                  actionColor,
                )}`}
              >
                <div className="text-[11px] font-extrabold text-[#0F295C] leading-tight">
                  {card.title}
                </div>
                {card.subtitle && (
                  <div className="text-[10px] text-slate-600 leading-tight mt-0.5">
                    {card.subtitle}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Row: 5 Pipeline Stages */}
        <div className="flex flex-col xl:flex-row items-stretch gap-1.5">
          {/* OBSERVE */}
          <div
            ref={registerRef('l3-observe')}
            onClick={() => onInspectComponent?.('l3-observe')}
            className={`xl:w-[15%] border-[1.5px] border-rose-500 rounded-lg p-2 bg-white cursor-pointer ${getNodeHighlightClass(
              'l3-observe',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            <div className="text-xs font-extrabold text-[#C81E5A] mb-1">
              OBSERVE
            </div>
            <div className="text-[10px] leading-snug text-slate-700 space-y-0.5">
              <div>Read PMS + HRIS</div>
              <div>• Rules</div>
              <div>• Previous History</div>
            </div>
          </div>

          <div className="flex xl:hidden items-center justify-center text-[#C81E5A] py-0.5 shrink-0">
            <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <div className="hidden xl:flex items-center justify-center text-[#C81E5A] shrink-0">
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>

          {/* REASON */}
          <div
            ref={registerRef('l3-reason')}
            onClick={() => onInspectComponent?.('l3-reason')}
            className={`xl:w-[19%] border-[1.5px] border-rose-500 rounded-lg p-2 bg-white cursor-pointer ${getNodeHighlightClass(
              'l3-reason',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            <div className="text-xs font-extrabold text-[#C81E5A] mb-1">
              REASON
            </div>
            <div className="text-[10px] leading-snug text-slate-700 space-y-0.5">
              <div>Days left</div>
              <div>• Who pending (Employee / Manager / Both)</div>
              <div>• Status Normalization</div>
              <div>• Priority: Overdue first</div>
            </div>
          </div>

          <div className="flex xl:hidden items-center justify-center text-[#C81E5A] py-0.5 shrink-0">
            <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <div className="hidden xl:flex items-center justify-center text-[#C81E5A] shrink-0">
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>

          {/* Configurable Rules Engine • No LLM */}
          <div
            ref={registerRef('l3-rules-engine')}
            onClick={() => onInspectComponent?.('l3-rules-engine')}
            className={`xl:w-[36%] border-[1.5px] border-purple-700 rounded-lg overflow-hidden bg-white flex flex-col cursor-pointer ${getNodeHighlightClass(
              'l3-rules-engine',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            <div className="bg-purple-700 text-white text-[10.5px] font-extrabold px-2.5 py-1">
              Configurable Rules Engine • No LLM
            </div>
            <div className="p-1.5 text-[10px] leading-snug text-slate-800 space-y-0.5">
              {RULES_ENGINE_ITEMS.map((rule) => (
                <div
                  key={rule}
                  className={getRuleHighlightClass(
                    rule,
                    isAnimating ? activeRuleText : null,
                    actionColor,
                  )}
                >
                  {rule}
                </div>
              ))}
            </div>
          </div>

          <div className="flex xl:hidden items-center justify-center text-[#C81E5A] py-0.5 shrink-0">
            <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <div className="hidden xl:flex items-center justify-center text-[#C81E5A] shrink-0">
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>

          {/* ACT */}
          <div
            ref={registerRef('l3-act')}
            onClick={() => onInspectComponent?.('l3-act')}
            className={`xl:w-[15%] border-[1.5px] border-rose-500 rounded-lg p-2 bg-white cursor-pointer ${getNodeHighlightClass(
              'l3-act',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            <div className="text-xs font-extrabold text-[#C81E5A] mb-1">
              ACT
            </div>
            <div className="text-[10px] leading-snug text-slate-700 space-y-0.5">
              <div>Dispatcher</div>
              <div>Calls Action Services (Layer 4)</div>
            </div>
          </div>

          <div className="flex xl:hidden items-center justify-center text-[#C81E5A] py-0.5 shrink-0">
            <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <div className="hidden xl:flex items-center justify-center text-[#C81E5A] shrink-0">
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>

          {/* LOG */}
          <div
            ref={registerRef('l3-log')}
            onClick={() => onInspectComponent?.('l3-log')}
            className={`xl:w-[15%] border-[1.5px] border-rose-500 rounded-lg p-2 bg-white cursor-pointer ${getNodeHighlightClass(
              'l3-log',
              isAnimating,
              activeIds,
              actionColor,
            )}`}
          >
            <div className="text-xs font-extrabold text-[#C81E5A] mb-1">
              LOG
            </div>
            <div className="text-[10px] leading-snug text-slate-700 space-y-0.5">
              <div>Write everything to DB</div>
              <div>Run summary + audit trail</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
