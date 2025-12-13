import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, MapPin, Clock, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { storageService } from '@/services/storage';
import type { Issue, IssueStatus, IssueCategory, IssuePriority } from '@/types/types';
import { formatDistanceToNow } from 'date-fns';

const statusColors: Record<IssueStatus, string> = {
  pending: 'bg-warning text-warning-foreground',
  'in-progress': 'bg-primary text-primary-foreground',
  resolved: 'bg-success text-success-foreground',
  closed: 'bg-muted text-muted-foreground',
};

const priorityColors: Record<IssuePriority, string> = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-primary/70 text-primary-foreground',
  high: 'bg-warning text-warning-foreground',
  critical: 'bg-destructive text-destructive-foreground',
};

const categoryLabels: Record<IssueCategory, string> = {
  equipment: 'Equipment',
  safety: 'Safety',
  infrastructure: 'Infrastructure',
  cleanliness: 'Cleanliness',
};

export default function IssuesPage() {
  const { user, isStaff } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const issues = storageService.getIssues();

  const filteredIssues = useMemo(() => {
    let filtered = issues;

    if (!isStaff) {
      filtered = filtered.filter(issue => issue.reportedBy === user?.id);
    }

    if (searchQuery) {
      filtered = filtered.filter(issue =>
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(issue => issue.status === statusFilter);
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(issue => issue.category === categoryFilter);
    }

    return filtered.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [issues, searchQuery, statusFilter, categoryFilter, isStaff, user]);

  const stats = useMemo(() => {
    const userIssues = isStaff ? issues : issues.filter(i => i.reportedBy === user?.id);
    return {
      total: userIssues.length,
      pending: userIssues.filter(i => i.status === 'pending').length,
      inProgress: userIssues.filter(i => i.status === 'in-progress').length,
      resolved: userIssues.filter(i => i.status === 'resolved').length,
    };
  }, [issues, isStaff, user]);

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Track Issues</h1>
          <p className="text-muted-foreground mt-2">
            {isStaff ? 'View and manage all campus issues' : 'Monitor the status of your reported issues'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Issues</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending</CardDescription>
              <CardTitle className="text-3xl text-warning">{stats.pending}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>In Progress</CardDescription>
              <CardTitle className="text-3xl text-primary">{stats.inProgress}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Resolved</CardDescription>
              <CardTitle className="text-3xl text-success">{stats.resolved}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search issues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="safety">Safety</SelectItem>
                    <SelectItem value="infrastructure">Infrastructure</SelectItem>
                    <SelectItem value="cleanliness">Cleanliness</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredIssues.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No issues found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredIssues.map((issue) => (
                  <Link key={issue.id} to={`/issues/${issue.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-lg font-semibold text-foreground">{issue.title}</h3>
                              <Badge className={priorityColors[issue.priority]}>
                                {issue.priority}
                              </Badge>
                              <Badge className={statusColors[issue.status]}>
                                {issue.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {issue.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Filter className="w-3 h-3" />
                                {categoryLabels[issue.category]}
                              </span>
                              {issue.location.building && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {issue.location.building}
                                  {issue.location.room && ` - ${issue.location.room}`}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                          {issue.images.length > 0 && (
                            <img
                              src={issue.images[0]}
                              alt="Issue"
                              className="w-full xl:w-24 h-24 object-cover rounded-lg"
                            />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
