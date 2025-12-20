import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, User, Building, MessageSquare, Send, Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuth } from '@/contexts/AuthContext';
import { storageService } from '@/services/storage';
import { generateIssueSolution } from '@/services/gemini-ai';
import type { Issue, Comment, IssueStatus } from '@/types/types';

const statusColors: Record<IssueStatus, string> = {
  pending: 'bg-warning text-warning-foreground',
  'in-progress': 'bg-primary text-primary-foreground',
  resolved: 'bg-success text-success-foreground',
  closed: 'bg-muted text-muted-foreground',
};

export default function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isStaff } = useAuth();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [newStatus, setNewStatus] = useState<IssueStatus>('pending');
  const [aiSuggestion, setAiSuggestion] = useState<string>('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [showAISuggestion, setShowAISuggestion] = useState(false);

  useEffect(() => {
    if (!id) return;
    const foundIssue = storageService.getIssueById(id);
    if (foundIssue) {
      setIssue(foundIssue);
      setNewStatus(foundIssue.status);
      setComments(storageService.getCommentsByIssueId(id));
    }
  }, [id]);

  const handleAddComment = () => {
    if (!newComment.trim() || !issue) return;

    const comment: Comment = {
      id: `comment-${Date.now()}`,
      issueId: issue.id,
      userId: user!.id,
      content: newComment,
      createdAt: new Date().toISOString(),
    };

    storageService.addComment(comment);
    setComments([...comments, comment]);
    setNewComment('');
    toast.success('Comment added');
  };

  const handleStatusUpdate = () => {
    if (!issue) return;

    storageService.updateIssue(issue.id, {
      status: newStatus,
      resolvedAt: newStatus === 'resolved' ? new Date().toISOString() : undefined,
    });

    const updatedIssue = storageService.getIssueById(issue.id);
    if (updatedIssue) {
      setIssue(updatedIssue);
    }

    const notification = {
      id: `notif-${Date.now()}`,
      userId: issue.reportedBy,
      issueId: issue.id,
      message: `Issue status updated to: ${newStatus}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    storageService.addNotification(notification);

    toast.success('Status updated successfully');
  };

  const handleGenerateAISolution = async () => {
    if (!issue) return;

    setIsGeneratingAI(true);
    setShowAISuggestion(true);
    setAiSuggestion('');

    try {
      const solution = await generateIssueSolution(issue, (progressText) => {
        setAiSuggestion(progressText);
      });

      setAiSuggestion(solution);
      toast.success('AI solution generated successfully');
    } catch (error) {
      toast.error('Failed to generate AI solution. Please try again.');
      setShowAISuggestion(false);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  if (!issue) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <p className="text-muted-foreground">Issue not found</p>
      </div>
    );
  }

  const reporter = storageService.getUserById(issue.reportedBy);

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-5xl mx-auto space-y-6">
        <Button variant="ghost" asChild>
          <Link to="/issues">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Issues
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="text-2xl">{issue.title}</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Badge className={statusColors[issue.status]}>{issue.status}</Badge>
                  <Badge variant="outline">{issue.priority} priority</Badge>
                  <Badge variant="outline">{issue.category}</Badge>
                </div>
              </div>
              {isStaff && (
                <div className="flex gap-2">
                  <Select value={newStatus} onValueChange={(value) => setNewStatus(value as IssueStatus)}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={handleStatusUpdate} disabled={newStatus === issue.status}>
                    Update Status
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{issue.description}</p>
            </div>

            {issue.images.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Photos</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {issue.images.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Issue photo ${index + 1}`}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Reported by:</span>
                  <span className="font-medium">{reporter?.fullName || 'Unknown'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Created:</span>
                  <span className="font-medium">{format(new Date(issue.createdAt), 'PPp')}</span>
                </div>
                {issue.resolvedAt && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Resolved:</span>
                    <span className="font-medium">{format(new Date(issue.resolvedAt), 'PPp')}</span>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {issue.location.building && (
                  <div className="flex items-center gap-2 text-sm">
                    <Building className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Building:</span>
                    <span className="font-medium">{issue.location.building}</span>
                  </div>
                )}
                {issue.location.room && (
                  <div className="flex items-center gap-2 text-sm">
                    <Building className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Room:</span>
                    <span className="font-medium">{issue.location.room}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Location:</span>
                  <span className="font-medium text-xs">
                    {issue.location.latitude.toFixed(6)}, {issue.location.longitude.toFixed(6)}
                  </span>
                </div>
                {issue.assignedDepartment && (
                  <div className="flex items-center gap-2 text-sm">
                    <Building className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Department:</span>
                    <span className="font-medium">{issue.assignedDepartment}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Solution Suggestion Card */}
        <Card className="border-primary/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="https://miaoda-edit-image.s3cdn.medo.dev/87kybxnduewx/IMG-883vczwqv75s.png"
                  alt="Gemini AI"
                  className="w-5 h-5"
                  data-editor-config="%7B%22defaultSrc%22%3A%22https%3A%2F%2Fmiaoda-edit-image.s3cdn.medo.dev%2F87kybxnduewx%2FIMG-883vczwqv75s.png%22%7D" />
                <CardTitle className="font-['MF-7e69d3dbe68d2480d87bb821212f5c61'] text-[18px]">GIMINI AI </CardTitle>
              </div>
              {!showAISuggestion && (
                <Button
                  onClick={handleGenerateAISolution}
                  disabled={isGeneratingAI}
                  variant="outline"
                  size="sm"
                >
                  {isGeneratingAI ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Solution
                    </>
                  )}
                </Button>
              )}
            </div>
            <CardDescription>
              Get AI-powered recommendations for resolving this issue
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!showAISuggestion && !isGeneratingAI && (
              <Alert>
                <Sparkles className="w-4 h-4" />
                <AlertTitle>AI-Powered Solutions</AlertTitle>
                <AlertDescription>
                  Click "Generate Solution" to get intelligent recommendations from Gemini AI,
                  including root cause analysis, immediate actions, and long-term solutions.
                </AlertDescription>
              </Alert>
            )}

            {isGeneratingAI && !aiSuggestion && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            )}

            {aiSuggestion && (
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {aiSuggestion}
                </ReactMarkdown>
              </div>
            )}

            {showAISuggestion && !isGeneratingAI && (
              <div className="mt-4 flex justify-end">
                <Button
                  onClick={handleGenerateAISolution}
                  variant="outline"
                  size="sm"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Regenerate Solution
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Comments & Updates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No comments yet</p>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => {
                  const commenter = storageService.getUserById(comment.userId);
                  return (
                    <div key={comment.id} className="border-l-2 border-primary pl-4 py-2">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{commenter?.fullName || 'Unknown'}</span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(comment.createdAt), 'PPp')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{comment.content}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <Separator />

            <div className="space-y-2">
              <Textarea
                placeholder="Add a comment or update..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-24"
              />
              <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                <Send className="w-4 h-4 mr-2" />
                Add Comment
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
