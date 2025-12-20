import type { User, Issue, Comment, Notification } from '@/types/types';

const STORAGE_KEYS = {
  USERS: 'campuscare_users',
  ISSUES: 'campuscare_issues',
  COMMENTS: 'campuscare_comments',
  NOTIFICATIONS: 'campuscare_notifications',
  CURRENT_USER: 'campuscare_current_user',
};

export const storageService = {
  getUsers: (): User[] => {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  setUsers: (users: User[]): void => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  addUser: (user: User): void => {
    const users = storageService.getUsers();
    users.push(user);
    storageService.setUsers(users);
  },

  updateUser: (userId: string, updates: Partial<User>): void => {
    const users = storageService.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      storageService.setUsers(users);
    }
  },

  deleteUser: (userId: string): void => {
    // Delete user account
    const users = storageService.getUsers();
    const filtered = users.filter(u => u.id !== userId);
    storageService.setUsers(filtered);

    // Delete user's issues
    const issues = storageService.getIssues();
    const filteredIssues = issues.filter(i => i.reportedBy !== userId);
    storageService.setIssues(filteredIssues);

    // Delete user's comments
    const comments = storageService.getComments();
    const filteredComments = comments.filter(c => c.userId !== userId);
    storageService.setComments(filteredComments);

    // Delete user's notifications
    const notifications = storageService.getNotifications();
    const filteredNotifications = notifications.filter(n => n.userId !== userId);
    storageService.setNotifications(filteredNotifications);

    // Clear current user if it's the deleted user
    const currentUser = storageService.getCurrentUser();
    if (currentUser?.id === userId) {
      storageService.setCurrentUser(null);
    }
  },

  getUserById: (userId: string): User | null => {
    const users = storageService.getUsers();
    return users.find(u => u.id === userId) || null;
  },

  getUserByUsername: (username: string): User | null => {
    const users = storageService.getUsers();
    return users.find(u => u.username === username) || null;
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser: (user: User | null): void => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getIssues: (): Issue[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ISSUES);
    return data ? JSON.parse(data) : [];
  },

  setIssues: (issues: Issue[]): void => {
    localStorage.setItem(STORAGE_KEYS.ISSUES, JSON.stringify(issues));
  },

  addIssue: (issue: Issue): void => {
    const issues = storageService.getIssues();
    issues.push(issue);
    storageService.setIssues(issues);
  },

  updateIssue: (issueId: string, updates: Partial<Issue>): void => {
    const issues = storageService.getIssues();
    const index = issues.findIndex(i => i.id === issueId);
    if (index !== -1) {
      issues[index] = { ...issues[index], ...updates, updatedAt: new Date().toISOString() };
      storageService.setIssues(issues);
    }
  },

  getIssueById: (issueId: string): Issue | null => {
    const issues = storageService.getIssues();
    return issues.find(i => i.id === issueId) || null;
  },

  deleteIssue: (issueId: string): void => {
    const issues = storageService.getIssues();
    const filtered = issues.filter(i => i.id !== issueId);
    storageService.setIssues(filtered);
  },

  getComments: (): Comment[] => {
    const data = localStorage.getItem(STORAGE_KEYS.COMMENTS);
    return data ? JSON.parse(data) : [];
  },

  setComments: (comments: Comment[]): void => {
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  },

  addComment: (comment: Comment): void => {
    const comments = storageService.getComments();
    comments.push(comment);
    storageService.setComments(comments);
  },

  getCommentsByIssueId: (issueId: string): Comment[] => {
    const comments = storageService.getComments();
    return comments.filter(c => c.issueId === issueId);
  },

  getNotifications: (): Notification[] => {
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return data ? JSON.parse(data) : [];
  },

  setNotifications: (notifications: Notification[]): void => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  },

  addNotification: (notification: Notification): void => {
    const notifications = storageService.getNotifications();
    notifications.push(notification);
    storageService.setNotifications(notifications);
  },

  getNotificationsByUserId: (userId: string): Notification[] => {
    const notifications = storageService.getNotifications();
    return notifications.filter(n => n.userId === userId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  markNotificationAsRead: (notificationId: string): void => {
    const notifications = storageService.getNotifications();
    const index = notifications.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      notifications[index].read = true;
      storageService.setNotifications(notifications);
    }
  },

  clearAllData: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },
};
