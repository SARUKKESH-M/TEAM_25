import type { ActivityFeedItem, EmployeeReviewRecord } from './types';

export type UserRole = 'HR' | 'HRBP' | 'Manager';

export const USER_ROLE_OPTIONS: {
  role: UserRole;
  label: string;
  badgeText: string;
  description: string;
}[] = [
  {
    role: 'HR',
    label: 'HR',
    badgeText: 'HR • Full access',
    description: 'View all employees, exceptions, and HR controls',
  },
  {
    role: 'HRBP',
    label: 'HRBP',
    badgeText: 'HRBP • Assigned only',
    description: 'View assigned employees only (read-only)',
  },
  {
    role: 'Manager',
    label: 'Manager',
    badgeText: 'Manager • Own team only',
    description: 'View direct report team only (read-only)',
  },
];

export function canAccessHrControls(role: UserRole): boolean {
  return role === 'HR';
}

export function filterEmployeesByRole(
  employees: EmployeeReviewRecord[],
  role: UserRole,
  activeManagerName: string,
): EmployeeReviewRecord[] {
  if (role === 'HR') return employees;
  if (role === 'HRBP') {
    return employees.filter((emp) => emp.assignedHrbp);
  }
  return employees.filter((emp) => emp.managerName === activeManagerName);
}

export function filterActivityFeedByRole(
  feed: ActivityFeedItem[],
  allEmployees: EmployeeReviewRecord[],
  visibleEmployees: EmployeeReviewRecord[],
  role: UserRole,
): ActivityFeedItem[] {
  if (role === 'HR') return feed;

  const visibleNames = visibleEmployees.map((e) => e.name);
  const hiddenNames = allEmployees
    .filter((e) => !visibleNames.includes(e.name))
    .map((e) => e.name);

  return feed.filter((item) => {
    const text = `${item.title} ${item.detail}`;
    const mentionsHidden = hiddenNames.some((name) => text.includes(name));
    if (mentionsHidden) return false;

    const mentionsVisible = visibleNames.some((name) => text.includes(name));
    if (mentionsVisible) return true;

    // Exclude HR-only operational notices from HRBP / Manager feeds
    const isHrOnlyNotice =
      text.includes('HR Controls') ||
      text.includes('HR Corrected') ||
      text.includes('Agent Paused');
    return !isHrOnlyNotice;
  });
}
