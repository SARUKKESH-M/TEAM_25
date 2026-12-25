import type { ActionColor } from './animationTimeline';

export const ACTION_HEX_COLORS: Record<ActionColor, string> = {
  blue: '#2563EB',
  orange: '#EA580C',
  green: '#16A34A',
  red: '#DC2626',
  amber: '#D97706',
  neutral: '#0F295C',
};

const ACTIVE_RING_CLASSES: Record<ActionColor, string> = {
  blue: 'ring-2 ring-blue-500 shadow-[0_0_16px_rgba(37,99,235,0.28)]',
  orange: 'ring-2 ring-orange-500 shadow-[0_0_16px_rgba(234,88,12,0.28)]',
  green: 'ring-2 ring-emerald-500 shadow-[0_0_16px_rgba(22,163,74,0.28)]',
  red: 'ring-2 ring-rose-600 shadow-[0_0_16px_rgba(220,38,38,0.28)]',
  amber: 'ring-2 ring-amber-500 shadow-[0_0_16px_rgba(217,119,6,0.28)]',
  neutral: 'ring-2 ring-[#0F295C] shadow-[0_0_14px_rgba(15,41,92,0.22)]',
};

const RULE_HIGHLIGHT_CLASSES: Record<ActionColor, string> = {
  blue: 'bg-blue-100 text-blue-950 font-extrabold ring-1 ring-blue-400',
  orange: 'bg-orange-100 text-orange-950 font-extrabold ring-1 ring-orange-400',
  green: 'bg-emerald-100 text-emerald-950 font-extrabold ring-1 ring-emerald-500',
  red: 'bg-rose-100 text-rose-950 font-extrabold ring-1 ring-rose-400',
  amber: 'bg-amber-100 text-amber-950 font-extrabold ring-1 ring-amber-400',
  neutral: 'bg-slate-200 text-[#0F295C] font-extrabold ring-1 ring-slate-400',
};

const BADGE_CLASSES: Record<ActionColor, string> = {
  blue: 'bg-blue-600 text-white',
  orange: 'bg-orange-600 text-white',
  green: 'bg-emerald-600 text-white',
  red: 'bg-rose-600 text-white',
  amber: 'bg-amber-600 text-white',
  neutral: 'bg-[#0F295C] text-white',
};

export interface AnimationHighlightProps {
  isAnimating?: boolean;
  activeIds?: string[];
  actionColor?: ActionColor;
  activeRuleText?: string | null;
  activeDbTables?: string[];
  successEmployeeIds?: string[];
  onInspectComponent?: (id: string) => void;
}

export function getNodeHighlightClass(
  id: string,
  isAnimating = false,
  activeIds: string[] = [],
  actionColor: ActionColor = 'neutral',
): string {
  if (!isAnimating) return 'transition-all duration-200';
  if (activeIds.includes(id)) {
    return `relative z-10 scale-[1.01] transition-all duration-200 ${ACTIVE_RING_CLASSES[actionColor]}`;
  }
  return 'opacity-40 transition-all duration-200';
}

export function getRuleHighlightClass(
  ruleText: string,
  activeRuleText: string | null | undefined,
  actionColor: ActionColor = 'neutral',
): string {
  if (activeRuleText && activeRuleText === ruleText) {
    return `px-1.5 py-0.5 rounded ${RULE_HIGHLIGHT_CLASSES[actionColor]}`;
  }
  return 'px-1.5 py-0.5 rounded transition-colors duration-150';
}

export function getActionBadgeClass(actionColor: ActionColor): string {
  return BADGE_CLASSES[actionColor];
}
