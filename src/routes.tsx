import type { ReactNode } from 'react';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReportIssuePage from './pages/ReportIssuePage';
import IssuesPage from './pages/IssuesPage';
import IssueDetailPage from './pages/IssueDetailPage';
import AdminDashboard from './pages/AdminDashboard';
import ProfilePage from './pages/ProfilePage';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  requireAuth?: boolean;
  adminOnly?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    element: <HomePage />,
    visible: true,
  },
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
    visible: false,
  },
  {
    name: 'Register',
    path: '/register',
    element: <RegisterPage />,
    visible: false,
  },
  {
    name: 'Report Issue',
    path: '/report',
    element: <ReportIssuePage />,
    visible: true,
    requireAuth: true,
  },
  {
    name: 'Track Issues',
    path: '/issues',
    element: <IssuesPage />,
    visible: true,
    requireAuth: true,
  },
  {
    name: 'Issue Detail',
    path: '/issues/:id',
    element: <IssueDetailPage />,
    visible: false,
    requireAuth: true,
  },
  {
    name: 'Admin Dashboard',
    path: '/admin',
    element: <AdminDashboard />,
    visible: true,
    requireAuth: true,
    adminOnly: true,
  },
  {
    name: 'Profile',
    path: '/profile',
    element: <ProfilePage />,
    visible: false,
    requireAuth: true,
  },
];

export default routes;
