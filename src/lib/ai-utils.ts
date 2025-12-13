import type { IssueCategory, IssuePriority } from '@/types/types';

const CATEGORY_WEIGHTS: Record<IssueCategory, number> = {
  safety: 10,
  equipment: 7,
  infrastructure: 8,
  cleanliness: 5,
};

const SEVERITY_KEYWORDS: Record<string, number> = {
  emergency: 10,
  urgent: 9,
  critical: 9,
  dangerous: 9,
  broken: 7,
  damaged: 7,
  leaking: 8,
  fire: 10,
  electrical: 9,
  gas: 10,
  flooding: 9,
  blocked: 6,
  dirty: 4,
  minor: 3,
  cosmetic: 2,
};

export function calculateIssuePriority(
  category: IssueCategory,
  title: string,
  description: string
): IssuePriority {
  let score = CATEGORY_WEIGHTS[category];

  const text = `${title} ${description}`.toLowerCase();
  
  for (const [keyword, weight] of Object.entries(SEVERITY_KEYWORDS)) {
    if (text.includes(keyword)) {
      score += weight;
    }
  }

  if (score >= 18) return 'critical';
  if (score >= 13) return 'high';
  if (score >= 8) return 'medium';
  return 'low';
}

export function routeToDepartment(category: IssueCategory): string {
  const departmentMap: Record<IssueCategory, string> = {
    equipment: 'IT & Equipment Services',
    safety: 'Campus Security',
    infrastructure: 'Facilities Management',
    cleanliness: 'Janitorial Services',
  };

  return departmentMap[category];
}

export function estimateResolutionTime(priority: IssuePriority): string {
  const timeMap: Record<IssuePriority, string> = {
    critical: '1-2 hours',
    high: '4-8 hours',
    medium: '1-2 days',
    low: '3-5 days',
  };

  return timeMap[priority];
}
