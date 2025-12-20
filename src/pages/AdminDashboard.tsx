import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, AlertCircle, TrendingUp, Clock, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { storageService } from '@/services/storage';
import type { DashboardStats } from '@/types/types';
import { formatDistanceToNow } from 'date-fns';

export default function AdminDashboard() {
  const issues = storageService.getIssues();
  const users = storageService.getUsers();

  const stats: DashboardStats = useMemo(() => {
    const totalIssues = issues.length;
    const pendingIssues = issues.filter(i => i.status === 'pending').length;
    const inProgressIssues = issues.filter(i => i.status === 'in-progress').length;
    const resolvedIssues = issues.filter(i => i.status === 'resolved').length;
    const criticalIssues = issues.filter(i => i.priority === 'critical').length;

    const resolvedWithTime = issues.filter(i => i.resolvedAt && i.createdAt);
    const avgResolutionTime = resolvedWithTime.length > 0
      ? resolvedWithTime.reduce((acc, issue) => {
          const created = new Date(issue.createdAt).getTime();
          const resolved = new Date(issue.resolvedAt!).getTime();
          return acc + (resolved - created);
        }, 0) / resolvedWithTime.length
      : 0;

    const issuesByCategory = {
      equipment: issues.filter(i => i.category === 'equipment').length,
      safety: issues.filter(i => i.category === 'safety').length,
      infrastructure: issues.filter(i => i.category === 'infrastructure').length,
      cleanliness: issues.filter(i => i.category === 'cleanliness').length,
    };

    const issuesByStatus = {
      pending: pendingIssues,
      'in-progress': inProgressIssues,
      resolved: resolvedIssues,
      closed: issues.filter(i => i.status === 'closed').length,
    };

    return {
      totalIssues,
      pendingIssues,
      inProgressIssues,
      resolvedIssues,
      criticalIssues,
      averageResolutionTime: avgResolutionTime / (1000 * 60 * 60),
      issuesByCategory,
      issuesByStatus,
    };
  }, [issues]);

  const recentIssues = useMemo(() => {
    return issues
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [issues]);

  const criticalIssues = useMemo(() => {
    return issues.filter(i => i.priority === 'critical' && i.status !== 'resolved');
  }, [issues]);

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Overview of campus issues and system analytics
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Total Issues
              </CardDescription>
              <CardTitle className="text-3xl">{stats.totalIssues}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Pending
              </CardDescription>
              <CardTitle className="text-3xl text-warning">{stats.pendingIssues}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                In Progress
              </CardDescription>
              <CardTitle className="text-3xl text-primary">{stats.inProgressIssues}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Users
              </CardDescription>
              <CardTitle className="text-3xl">{users.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Issues by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(stats.issuesByCategory).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize">{category}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{
                            width: `${stats.totalIssues > 0 ? (count / stats.totalIssues) * 100 : 0}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold w-8 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Issues by Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(stats.issuesByStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize">{status.replace('-', ' ')}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-secondary"
                          style={{
                            width: `${stats.totalIssues > 0 ? (count / stats.totalIssues) * 100 : 0}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold w-8 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {criticalIssues.length > 0 && (
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Critical Issues Requiring Attention
              </CardTitle>
              <CardDescription>
                These issues need immediate attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {criticalIssues.map((issue) => (
                  <Link key={issue.id} to={`/issues/${issue.id}`}>
                    <div className="p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="font-medium">{issue.title}</h4>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {issue.description}
                          </p>
                        </div>
                        <Badge variant="destructive">Critical</Badge>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Recent Issues</CardTitle>
            <CardDescription>Latest reported issues across campus</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentIssues.map((issue) => {
                const reporter = storageService.getUserById(issue.reportedBy);
                return (
                  <Link key={issue.id} to={`/issues/${issue.id}`}>
                    <div className="p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{issue.title}</h4>
                            <Badge variant="outline" className="text-xs">
                              {issue.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Reported by {reporter?.fullName || 'Unknown'} •{' '}
                            {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                        <Badge
                          className={
                            issue.status === 'pending'
                              ? 'bg-warning text-warning-foreground'
                              : issue.status === 'in-progress'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-success text-success-foreground'
                          }
                        >
                          {issue.status}
                        </Badge>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Avg Resolution Time</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {stats.averageResolutionTime > 0
                  ? `${stats.averageResolutionTime.toFixed(1)} hours`
                  : 'N/A'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Critical Issues</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-destructive">{stats.criticalIssues}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Resolution Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-success">
                {stats.totalIssues > 0
                  ? `${((stats.resolvedIssues / stats.totalIssues) * 100).toFixed(1)}%`
                  : '0%'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
