export type UserRole = 'student' | 'staff' | 'admin';

export type IssueCategory = 'equipment' | 'safety' | 'infrastructure' | 'cleanliness';

export type IssueStatus = 'pending' | 'in-progress' | 'resolved' | 'closed';

export type IssuePriority = 'low' | 'medium' | 'high' | 'critical';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  fullName: string;
  department?: string;
  createdAt: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  building?: string;
  room?: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  priority: IssuePriority;
  location: Location;
  images: string[];
  reportedBy: string;
  assignedTo?: string;
  assignedDepartment?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface Comment {
  id: string;
  issueId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  issueId: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalIssues: number;
  pendingIssues: number;
  inProgressIssues: number;
  resolvedIssues: number;
  criticalIssues: number;
  averageResolutionTime: number;
  issuesByCategory: Record<IssueCategory, number>;
  issuesByStatus: Record<IssueStatus, number>;
}
