import { AlertTriangle, Phone, MessageCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { EMERGENCY_HELPLINE, getWhatsAppLink } from '@/lib/urgent-issue-detector';

interface UrgentIssueAlertProps {
  issueType: string;
  message: string;
  description: string;
}

export default function UrgentIssueAlert({ issueType, message, description }: UrgentIssueAlertProps) {
  const handleCall = () => {
    window.location.href = `tel:${EMERGENCY_HELPLINE}`;
  };

  const handleWhatsApp = () => {
    const whatsappLink = getWhatsAppLink(issueType, description);
    window.open(whatsappLink, '_blank');
  };

  return (
    <Alert variant="destructive" className="border-2 border-destructive bg-destructive/10 animate-pulse-slow">
      <AlertTriangle className="h-5 w-5" />
      <AlertTitle className="text-lg font-bold flex items-center gap-2">
        🚨 Urgent Physical Issue Detected: {issueType}
      </AlertTitle>
      <AlertDescription className="space-y-4 mt-2">
        <p className="text-base leading-relaxed">
          {message}
        </p>
        
        <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4 space-y-3 border border-border">
          <p className="font-semibold text-foreground">
            ⚡ This issue requires immediate professional assistance
          </p>
          <p className="text-sm text-muted-foreground">
            AI cannot fix physical problems like electrical issues, water leaks, or structural damage.
            Please contact our emergency helpline for immediate support.
          </p>
        </div>

        <div className="space-y-3">
          <p className="font-semibold text-foreground">📞 Emergency Contact Options:</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              type="button"
              onClick={handleCall}
              className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-elegant hover:shadow-glow transition-smooth"
              size="lg"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call Helpline
              <span className="ml-2 font-mono">{EMERGENCY_HELPLINE}</span>
            </Button>

            <Button
              type="button"
              onClick={handleWhatsApp}
              className="w-full bg-success hover:bg-success/90 text-success-foreground shadow-elegant hover:shadow-glow transition-smooth"
              size="lg"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              WhatsApp Support
            </Button>
          </div>
        </div>

        <div className="bg-warning/10 border border-warning rounded-lg p-3">
          <p className="text-sm text-foreground">
            <strong>⚠️ Important:</strong> For life-threatening emergencies (fire, gas leak, electrical shock),
            call emergency services (911/112) immediately and evacuate the area.
          </p>
        </div>
      </AlertDescription>
    </Alert>
  );
}
