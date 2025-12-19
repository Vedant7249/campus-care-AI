import { Link } from 'react-router-dom';
import { AlertCircle, MapPin, Zap, Shield, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import EmergencyContact from '@/components/common/EmergencyContact';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: AlertCircle,
      title: 'Easy Reporting',
      description: 'Report campus issues quickly with our intuitive interface and photo upload.',
    },
    {
      icon: MapPin,
      title: 'Geolocation Tracking',
      description: 'Precise location tracking ensures issues are resolved at the right place.',
    },
    {
      icon: Zap,
      title: 'AI Prioritization',
      description: 'Smart algorithms automatically prioritize issues based on severity and impact.',
    },
    {
      icon: Shield,
      title: 'Real-time Updates',
      description: 'Stay informed with instant notifications about your reported issues.',
    },
    {
      icon: TrendingUp,
      title: 'Analytics Dashboard',
      description: 'Track resolution times and identify trends with comprehensive analytics.',
    },
    {
      icon: Users,
      title: 'Collaborative Platform',
      description: 'Connect students, staff, and administrators for efficient problem-solving.',
    },
  ];

  return (
    <div className="min-h-screen gradient-subtle">
      <section className="relative py-20 xl:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center space-y-8">
            <div className="flex justify-center mb-6 animate-float">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse-slow" />
                <img
                  src="https://miaoda-edit-image.s3cdn.medo.dev/87kybxnduewx/IMG-884ayo1h6134.png"
                  alt="CampusCare AI Logo"
                  className="w-24 h-24 xl:w-32 xl:h-32 object-contain relative z-10"
                  data-editor-config="%7B%22defaultSrc%22%3A%22https%3A%2F%2Fmiaoda-conversation-file.s3cdn.medo.dev%2Fuser-87ky41ius5c0%2Fconv-87kybxndueww%2F20251214%2Ffile-8846ktkgrh8g.png%22%2C%22x%22%3A204.79466972351074%2C%22y%22%3A89.91002540588379%2C%22width%22%3A231.43527946472167%2C%22height%22%3A155.21966972351072%2C%22rotate%22%3A0%7D" />
              </div>
            </div>
            <h1 className="text-4xl xl:text-6xl font-bold text-foreground">
              Welcome to <span className="gradient-text">CampusCare AI</span>
            </h1>
            <p className="text-xl xl:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Your intelligent platform for reporting and resolving campus issues with AI-powered
              prioritization and real-time tracking
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              {isAuthenticated ? (
                <>
                  <Button size="lg" className="shadow-elegant hover:shadow-glow transition-smooth" asChild>
                    <Link to="/report">Report an Issue</Link>
                  </Button>
                  <Button size="lg" variant="outline" className="hover-lift" asChild>
                    <Link to="/issues">Track Issues</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" className="shadow-elegant hover:shadow-glow transition-smooth" asChild>
                    <Link to="/register">Get Started</Link>
                  </Button>
                  <Button size="lg" variant="outline" className="hover-lift" asChild>
                    <Link to="/login">Login</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Contact Section */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 bg-card/30 backdrop-blur-sm border-y border-border">
        <div className="max-w-7xl mx-auto">
          <EmergencyContact variant="banner" />
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-card/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl xl:text-4xl font-bold mb-4">
              <span className="gradient-text">Powerful Features</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Everything you need to manage campus issues efficiently
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {/* Emergency Contact Card - Featured */}
            <div className="md:col-span-2 xl:col-span-1">
              <EmergencyContact variant="card" className="h-full" />
            </div>

            {features.map((feature, index) => (
              <Card key={index} className="border-border hover-lift bg-card/80 backdrop-blur-sm transition-smooth group">
                <CardHeader>
                  <div className="w-14 h-14 gradient-primary rounded-xl flex items-center justify-center mb-4 shadow-elegant group-hover:shadow-glow transition-smooth">
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 via-primary/5 to-accent/5 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl xl:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple steps to report and resolve campus issues
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4 group">
              <div className="w-20 h-20 gradient-primary text-white rounded-2xl flex items-center justify-center text-3xl font-bold mx-auto shadow-elegant group-hover:shadow-glow transition-smooth group-hover:scale-110 transition-bounce">
                1
              </div>
              <h3 className="text-xl font-semibold text-foreground">Report Issue</h3>
              <p className="text-muted-foreground leading-relaxed">
                Submit a detailed report with photos and location information
              </p>
            </div>

            <div className="text-center space-y-4 group">
              <div className="w-20 h-20 bg-secondary text-secondary-foreground rounded-2xl flex items-center justify-center text-3xl font-bold mx-auto shadow-elegant group-hover:shadow-glow transition-smooth group-hover:scale-110 transition-bounce">
                2
              </div>
              <h3 className="text-xl font-semibold text-foreground">AI Processing</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our AI automatically prioritizes and routes to the right department
              </p>
            </div>

            <div className="text-center space-y-4 group">
              <div className="w-20 h-20 bg-success text-success-foreground rounded-2xl flex items-center justify-center text-3xl font-bold mx-auto shadow-elegant group-hover:shadow-glow transition-smooth group-hover:scale-110 transition-bounce">
                3
              </div>
              <h3 className="text-xl font-semibold text-foreground">Track & Resolve</h3>
              <p className="text-muted-foreground leading-relaxed">
                Monitor progress and receive updates until the issue is resolved
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="py-20 px-4 sm:px-6 lg:px-8 gradient-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-20 pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
          <h2 className="text-4xl xl:text-5xl font-bold text-white">Ready to Make a Difference?</h2>
          <p className="text-xl text-white/90 leading-relaxed">
            Join thousands of students and staff making our campus a better place
          </p>
          {!isAuthenticated && (
            <Button size="lg" variant="secondary" className="shadow-elegant hover:shadow-glow transition-smooth hover:scale-105" asChild>
              <Link to="/register">Create Your Account</Link>
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
