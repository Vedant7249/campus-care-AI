import { Phone, MessageCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { EMERGENCY_HELPLINE, WHATSAPP_NUMBER, getWhatsAppLink } from '@/lib/urgent-issue-detector';

interface EmergencyContactProps {
  variant?: 'card' | 'banner';
  className?: string;
}

export default function EmergencyContact({ variant = 'card', className = '' }: EmergencyContactProps) {
  const handleCall = () => {
    window.location.href = `tel:${EMERGENCY_HELPLINE}`;
  };

  const handleWhatsApp = () => {
    try {
      const whatsappLink = getWhatsAppLink(
        'General Emergency',
        'I need immediate assistance with a campus emergency.'
      );
      
      const newWindow = window.open(whatsappLink, '_blank', 'noopener,noreferrer');
      
      if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
        toast.info(
          `WhatsApp: ${WHATSAPP_NUMBER}\nOpen WhatsApp and contact us for emergency support.`,
          { duration: 6000 }
        );
      } else {
        toast.success('Opening WhatsApp...');
      }
    } catch (error) {
      console.error('WhatsApp open error:', error);
      toast.info(
        `WhatsApp: ${WHATSAPP_NUMBER}\nOpen WhatsApp and contact us for emergency support.`,
        { duration: 6000 }
      );
    }
  };

  if (variant === 'banner') {
    return (
      <div className={`bg-destructive/10 border-l-4 border-destructive rounded-lg p-4 ${className}`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-start gap-3 flex-1">
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-foreground">Emergency Helpline</h3>
              <p className="text-sm text-muted-foreground">
                For urgent physical issues (electricity, water leaks, etc.)
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button
              onClick={handleCall}
              size="sm"
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground flex-1 sm:flex-none"
            >
              <Phone className="w-4 h-4 mr-2" />
              Call {EMERGENCY_HELPLINE}
            </Button>
            <Button
              onClick={handleWhatsApp}
              size="sm"
              className="bg-success hover:bg-success/90 text-success-foreground flex-1 sm:flex-none"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              WhatsApp
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className={`border-destructive/50 bg-gradient-to-br from-destructive/5 to-destructive/10 hover-lift ${className}`}>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-destructive rounded-xl flex items-center justify-center shadow-elegant">
            <AlertCircle className="w-6 h-6 text-destructive-foreground" />
          </div>
          <div>
            <CardTitle className="text-xl">Emergency Helpline</CardTitle>
            <CardDescription>24/7 Support Available</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          For urgent physical issues like electrical problems, water leaks, gas leaks, or any emergency
          that requires immediate professional assistance.
        </p>
        
        <div className="space-y-2">
          <Button
            onClick={handleCall}
            className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-elegant hover:shadow-glow transition-smooth"
            size="lg"
          >
            <Phone className="w-5 h-5 mr-2" />
            Call Emergency Helpline
            <span className="ml-2 font-mono text-sm">{EMERGENCY_HELPLINE}</span>
          </Button>

          <Button
            onClick={handleWhatsApp}
            className="w-full bg-success hover:bg-success/90 text-success-foreground shadow-elegant hover:shadow-glow transition-smooth"
            size="lg"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            WhatsApp Support
          </Button>
        </div>

        <div className="bg-warning/10 border border-warning rounded-lg p-3">
          <p className="text-xs text-foreground">
            <strong>⚠️ Note:</strong> For life-threatening emergencies, call 911/112 immediately.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
