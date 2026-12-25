import React, { useLayoutEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Mail } from 'lucide-react';
import { ACTION_HEX_COLORS } from '../engine/highlightStyles';
import type { ActionColor, PacketRoute } from '../engine/animationTimeline';

interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

interface ConnectorGeometry {
  width: number;
  height: number;
  rects: Record<string, RectBox>;
}

interface ArchitectureConnectorsProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  getElement: (id: string) => HTMLElement | null;
  activeFrameId?: string | null;
  packetRoute?: PacketRoute | null;
  actionColor?: ActionColor;
  speed?: number;
  layoutKey?: string;
}

const REQUIRED_IDS = [
  'layer-1',
  'screen-1',
  'screen-2',
  'screen-3',
  'manual-run',
  'layer-2',
  'l2-fastapi',
  'l2-feed-polling',
  'layer-3',
  'l3-apscheduler',
  'l3-catch-up',
  'l3-single-lock',
  'l3-separate-worker',
  'l3-observe',
  'l3-reason',
  'l3-rules-engine',
  'l3-act',
  'l3-log',
  'layer-4',
  'l4-write-action-log',
  'l4-notification-service',
  'l4-escalation-service',
  'l4-hris-filing-service',
  'l4-metrics-kpi-service',
  'layer-5',
  'l5-pms-adapter',
  'l5-hris-adapter',
  'l5-email-adapter',
  'l5-exception-queue',
  'layer-6',
  'layer-7',
  'l7-pms-mock',
  'l7-hris-simulated',
  'l7-email-smtp',
] as const;

function getEdgeEndpoints(
  from: RectBox,
  to: RectBox,
): { x1: number; y1: number; x2: number; y2: number } {
  const dx = to.cx - from.cx;
  const dy = to.cy - from.cy;

  if (Math.abs(dx) > Math.abs(dy) * 1.15) {
    return dx > 0
      ? { x1: from.right, y1: from.cy, x2: to.left, y2: to.cy }
      : { x1: from.left, y1: from.cy, x2: to.right, y2: to.cy };
  }

  return dy >= 0
    ? { x1: from.cx, y1: from.bottom, x2: to.cx, y2: to.top }
    : { x1: from.cx, y1: from.top, x2: to.cx, y2: to.bottom };
}

export const ArchitectureConnectors: React.FC<ArchitectureConnectorsProps> = ({
  containerRef,
  getElement,
  activeFrameId = null,
  packetRoute = null,
  actionColor = 'neutral',
  speed = 1,
  layoutKey = '',
}) => {
  const [geom, setGeom] = useState<ConnectorGeometry | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const cRect = container.getBoundingClientRect();
      if (cRect.width === 0 || cRect.height === 0) return;

      const rects: Record<string, RectBox> = {};
      for (const id of REQUIRED_IDS) {
        const el = getElement(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const left = r.left - cRect.left;
        const top = r.top - cRect.top;
        rects[id] = {
          left,
          top,
          right: left + r.width,
          bottom: top + r.height,
          width: r.width,
          height: r.height,
          cx: left + r.width / 2,
          cy: top + r.height / 2,
        };
      }

      setGeom({
        width: cRect.width,
        height: cRect.height,
        rects,
      });
    };

    const raf = window.requestAnimationFrame(measure);

    const observer = new ResizeObserver(() => {
      measure();
    });
    observer.observe(container);
    window.addEventListener('resize', measure);

    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [containerRef, getElement, layoutKey]);

  if (!geom) return null;

  const { rects, width, height } = geom;
  const l1 = rects['layer-1'];
  const manualRun = rects['manual-run'];
  const l2 = rects['layer-2'];
  const fastapi = rects['l2-fastapi'];
  const l3 = rects['layer-3'];
  const apscheduler = rects['l3-apscheduler'];
  const act = rects['l3-act'];
  const l4 = rects['layer-4'];
  const l5 = rects['layer-5'];
  const pmsAdapter = rects['l5-pms-adapter'];
  const hrisAdapter = rects['l5-hris-adapter'];
  const emailAdapter = rects['l5-email-adapter'];
  const exceptionQueue = rects['l5-exception-queue'];
  const l6 = rects['layer-6'];
  const l7 = rects['layer-7'];
  const pmsMock = rects['l7-pms-mock'];
  const hrisSim = rects['l7-hris-simulated'];
  const emailSmtp = rects['l7-email-smtp'];

  if (!l1 || !l2 || !l3 || !l4 || !l5 || !l6 || !l7) {
    return null;
  }

  const isSideBySide = l6.left > l2.right - 4;
  const gap12Y = (l1.bottom + l2.top) / 2;
  const corridorX = isSideBySide ? (l2.right + l6.left) / 2 : l2.right + 10;

  const activeColorHex = ACTION_HEX_COLORS[actionColor];
  const fromRect = packetRoute ? rects[packetRoute.fromId] : undefined;
  const toRect = packetRoute ? rects[packetRoute.toId] : undefined;
  const activeEndpoints =
    fromRect && toRect ? getEdgeEndpoints(fromRect, toRect) : null;

  const packetDuration = Math.max(0.25, 0.55 / speed);

  return (
    <>
      <svg
        className="pointer-events-none absolute inset-0 hidden lg:block overflow-visible z-20"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
      >
        <defs>
          <marker
            id="arrow-orange"
            markerWidth="7"
            markerHeight="7"
            refX="5.5"
            refY="3.5"
            orient="auto"
          >
            <path d="M0,0.5 L6.5,3.5 L0,6.5 z" fill="#D97706" />
          </marker>
          <marker
            id="arrow-navy"
            markerWidth="7"
            markerHeight="7"
            refX="5.5"
            refY="3.5"
            orient="auto"
          >
            <path d="M0,0.5 L6.5,3.5 L0,6.5 z" fill="#0F295C" />
          </marker>
          <marker
            id="arrow-navy-start"
            markerWidth="7"
            markerHeight="7"
            refX="1"
            refY="3.5"
            orient="auto"
          >
            <path d="M6.5,0.5 L0,3.5 L6.5,6.5 z" fill="#0F295C" />
          </marker>
          <marker
            id="arrow-green"
            markerWidth="7"
            markerHeight="7"
            refX="5.5"
            refY="3.5"
            orient="auto"
          >
            <path d="M0,0.5 L6.5,3.5 L0,6.5 z" fill="#15803D" />
          </marker>
          <marker
            id="arrow-teal"
            markerWidth="7"
            markerHeight="7"
            refX="5.5"
            refY="3.5"
            orient="auto"
          >
            <path d="M0,0.5 L6.5,3.5 L0,6.5 z" fill="#0F766E" />
          </marker>
          <marker
            id="arrow-blue"
            markerWidth="7"
            markerHeight="7"
            refX="5.5"
            refY="3.5"
            orient="auto"
          >
            <path d="M0,0.5 L6.5,3.5 L0,6.5 z" fill="#2563EB" />
          </marker>
        </defs>

        {/* 1. Layer 1 -> Layer 2 (Blue Dashboard Read / Auth Flow) */}
        {fastapi && (
          <line
            x1={fastapi.cx - 18}
            y1={l1.bottom + 2}
            x2={fastapi.cx - 18}
            y2={l2.top - 4}
            stroke="#2563EB"
            strokeWidth="1.75"
            markerEnd="url(#arrow-blue)"
          />
        )}

        {/* 2. Manual Run -> FastAPI (Dashed Orange: "Run now via FastAPI") */}
        {manualRun && fastapi && (
          <>
            <path
              d={`M ${manualRun.cx} ${l1.bottom + 2} L ${manualRun.cx} ${gap12Y} L ${fastapi.cx + 10} ${gap12Y} L ${fastapi.cx + 10} ${l2.top - 4}`}
              fill="none"
              stroke="#D97706"
              strokeWidth="1.75"
              strokeDasharray="5 4"
              markerEnd="url(#arrow-orange)"
            />
            <rect
              x={(fastapi.cx + manualRun.cx) / 2 - 64}
              y={gap12Y - 8}
              width="128"
              height="16"
              rx="3"
              fill="#F8FAFC"
            />
            <text
              x={(fastapi.cx + manualRun.cx) / 2}
              y={gap12Y + 3.5}
              textAnchor="middle"
              className="fill-amber-700 text-[10.5px] font-bold"
            >
              Run now via FastAPI
            </text>
          </>
        )}

        {/* 3. Dashed Orange branch into Layer 6 + Vertical Status/Feedback Spine */}
        {isSideBySide && manualRun && (
          <>
            <path
              d={`M ${corridorX - 8} ${gap12Y} L ${l6.cx - 40} ${gap12Y} L ${l6.cx - 40} ${l6.top - 4}`}
              fill="none"
              stroke="#D97706"
              strokeWidth="1.75"
              strokeDasharray="5 4"
              markerEnd="url(#arrow-orange)"
            />
            <line
              x1={corridorX - 8}
              y1={l5.cy + 14}
              x2={corridorX - 8}
              y2={l1.bottom + 5}
              stroke="#D97706"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              markerEnd="url(#arrow-orange)"
            />
            <line
              x1={l5.right + 2}
              y1={l5.cy + 14}
              x2={corridorX - 8}
              y2={l5.cy + 14}
              stroke="#D97706"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          </>
        )}

        {/* 4. Layer 2 (FastAPI) -> Layer 3 (APScheduler): "Run now" */}
        {fastapi && apscheduler && (
          <>
            <line
              x1={fastapi.cx + 10}
              y1={l2.bottom + 2}
              x2={fastapi.cx + 10}
              y2={l3.top - 4}
              stroke="#D97706"
              strokeWidth="1.75"
              markerEnd="url(#arrow-orange)"
            />
            <text
              x={fastapi.cx + 18}
              y={(l2.bottom + l3.top) / 2 + 3}
              className="fill-amber-700 text-[10.5px] font-bold"
            >
              Run now
            </text>
          </>
        )}

        {/* 5. Layer 3 (ACT) -> Layer 4: "Act calls only the service needed" */}
        {act && (
          <>
            <line
              x1={act.cx}
              y1={l3.bottom + 2}
              x2={act.cx}
              y2={l4.top - 4}
              stroke="#0F295C"
              strokeWidth="1.75"
              markerEnd="url(#arrow-navy)"
            />
            <text
              x={act.cx - 8}
              y={(l3.bottom + l4.top) / 2 + 3}
              textAnchor="end"
              className="fill-[#0F295C] text-[10.5px] font-bold"
            >
              Act calls only the service needed
            </text>
          </>
        )}

        {/* 6. Layer 4 -> Layer 5 Adapter Connectors */}
        {pmsAdapter && (
          <line
            x1={pmsAdapter.cx}
            y1={l4.bottom + 2}
            x2={pmsAdapter.cx}
            y2={l5.top - 4}
            stroke="#0F766E"
            strokeWidth="1.75"
            markerEnd="url(#arrow-teal)"
          />
        )}
        {hrisAdapter && (
          <line
            x1={hrisAdapter.cx}
            y1={l4.bottom + 2}
            x2={hrisAdapter.cx}
            y2={l5.top - 4}
            stroke="#0F766E"
            strokeWidth="1.75"
            markerEnd="url(#arrow-teal)"
          />
        )}
        {emailAdapter && (
          <line
            x1={emailAdapter.cx}
            y1={l4.bottom + 2}
            x2={emailAdapter.cx}
            y2={l5.top - 4}
            stroke="#0F766E"
            strokeWidth="1.75"
            markerEnd="url(#arrow-teal)"
          />
        )}
        {exceptionQueue && (
          <line
            x1={exceptionQueue.cx}
            y1={l4.bottom + 2}
            x2={exceptionQueue.cx}
            y2={l5.top - 4}
            stroke="#D97706"
            strokeWidth="1.75"
            markerEnd="url(#arrow-orange)"
          />
        )}

        {/* 7. Layer 5 -> Layer 7 External Systems */}
        {pmsAdapter && pmsMock && (
          <>
            <line
              x1={pmsAdapter.cx}
              y1={l5.bottom + 2}
              x2={pmsMock.cx}
              y2={l7.top - 4}
              stroke="#15803D"
              strokeWidth="1.75"
              markerEnd="url(#arrow-green)"
            />
            <text
              x={(pmsAdapter.cx + pmsMock.cx) / 2 - 8}
              y={(l5.bottom + l7.top) / 2 + 3}
              textAnchor="end"
              className="fill-emerald-800 text-[10.5px] font-bold"
            >
              Read
            </text>
          </>
        )}

        {hrisAdapter && hrisSim && (
          <>
            <line
              x1={hrisAdapter.cx}
              y1={l5.bottom + 2}
              x2={hrisSim.cx}
              y2={l7.top - 4}
              stroke="#15803D"
              strokeWidth="1.75"
              markerEnd="url(#arrow-green)"
            />
            <text
              x={(hrisAdapter.cx + hrisSim.cx) / 2 - 8}
              y={(l5.bottom + l7.top) / 2 + 3}
              textAnchor="end"
              className="fill-emerald-800 text-[10.5px] font-bold"
            >
              Read / Write
            </text>
          </>
        )}

        {emailAdapter && emailSmtp && (
          <>
            <line
              x1={emailAdapter.cx}
              y1={l5.bottom + 2}
              x2={emailSmtp.cx}
              y2={l7.top - 4}
              stroke="#0F766E"
              strokeWidth="1.75"
              markerEnd="url(#arrow-teal)"
            />
            <text
              x={(emailAdapter.cx + emailSmtp.cx) / 2 - 8}
              y={(l5.bottom + l7.top) / 2 + 3}
              textAnchor="end"
              className="fill-teal-800 text-[10.5px] font-bold"
            >
              Send Only
            </text>
          </>
        )}

        {/* 8. Bidirectional Read / Write Arrows into Layer 6 (Shared Agent Database) */}
        {isSideBySide &&
          [l2, l3, l4, l5].map((layerRect, idx) => (
            <line
              key={idx}
              x1={layerRect.right + 4}
              y1={layerRect.cy}
              x2={l6.left - 4}
              y2={layerRect.cy}
              stroke="#0F295C"
              strokeWidth="1.75"
              markerStart="url(#arrow-navy-start)"
              markerEnd="url(#arrow-navy)"
            />
          ))}

        {/* 9. Active Animated Flow Line */}
        {activeEndpoints && (
          <motion.line
            key={`line-${activeFrameId}`}
            x1={activeEndpoints.x1}
            y1={activeEndpoints.y1}
            x2={activeEndpoints.x2}
            y2={activeEndpoints.y2}
            stroke={activeColorHex}
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 0.95 }}
            transition={{ duration: packetDuration, ease: 'easeInOut' }}
          />
        )}
      </svg>

      {/* Animated Framer Motion Data Packet (Dot / Email Envelope / HRIS Check / Alert) */}
      {activeEndpoints && packetRoute && (
        <div className="pointer-events-none absolute inset-0 hidden lg:block z-30">
          <motion.div
            key={`pkt-${activeFrameId}`}
            initial={{
              x: activeEndpoints.x1 - 14,
              y: activeEndpoints.y1 - 14,
              scale: 0.8,
              opacity: 0.7,
            }}
            animate={{
              x: activeEndpoints.x2 - 14,
              y: activeEndpoints.y2 - 14,
              scale: 1,
              opacity: 1,
            }}
            transition={{ duration: packetDuration, ease: 'easeInOut' }}
            style={{ backgroundColor: activeColorHex }}
            className="w-7 h-7 rounded-full flex items-center justify-center shadow-lg ring-2 ring-white"
          >
            {packetRoute.kind === 'envelope' ? (
              <Mail className="w-3.5 h-3.5 text-white" />
            ) : packetRoute.kind === 'check' ? (
              <CheckCircle2 className="w-4 h-4 text-white" />
            ) : packetRoute.kind === 'alert' ? (
              <AlertTriangle className="w-3.5 h-3.5 text-white" />
            ) : (
              <span className="w-2.5 h-2.5 rounded-full bg-white" />
            )}
          </motion.div>
        </div>
      )}
    </>
  );
};
