import { AlertTriangle, Phone, MessageCircle, Copy } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { EMERGENCY_HELPLINE, WHATSAPP_NUMBER, getWhatsAppLink } from '@/lib/urgent-issue-detector';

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
    try {
      const whatsappLink = getWhatsAppLink(issueType, description);
      
      // Try to open WhatsApp
      const newWindow = window.open(whatsappLink, '_blank', 'noopener,noreferrer');
      
      // If popup was blocked or failed, provide fallback
      if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
        // Fallback: Copy number and show instructions
        handleCopyNumber();
      } else {
        toast.success('Opening WhatsApp...');
      }
    } catch (error) {
      console.error('WhatsApp open error:', error);
      handleCopyNumber();
    }
  };

  const handleCopyNumber = () => {
    const fullMessage = `🚨 Urgent Issue Report\n\nIssue Type: ${issueType}\n\nDescription: ${description}\n\nPlease assist immediately.`;
    
    // Try to copy to clipboard
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(`WhatsApp: ${WHATSAPP_NUMBER}\n\n${fullMessage}`)
        .then(() => {
          toast.success(
            `WhatsApp number copied! (${WHATSAPP_NUMBER})\nOpen WhatsApp manually and paste the message.`,
            { duration: 8000 }
          );
        })
        .catch(() => {
          toast.info(
            `WhatsApp Number: ${WHATSAPP_NUMBER}\nPlease save this number and contact via WhatsApp.`,
            { duration: 8000 }
          );
        });
    } else {
      toast.info(
        `WhatsApp Number: ${WHATSAPP_NUMBER}\nPlease save this number and contact via WhatsApp.`,
        { duration: 8000 }
      );
    }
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
              <span className="ml-2 font-mono text-sm">{EMERGENCY_HELPLINE}</span>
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

          <Button
            type="button"
            onClick={handleCopyNumber}
            variant="outline"
            className="w-full"
            size="sm"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy WhatsApp Number ({WHATSAPP_NUMBER})
          </Button>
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
