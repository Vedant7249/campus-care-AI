import { Link } from 'react-router-dom';
import { AlertCircle, MapPin, Zap, Shield, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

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
    <div className="min-h-screen bg-background">
      <section className="relative py-20 xl:py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-8">
            <div className="flex justify-center mb-6">
              <img
                src="https://miaoda-edit-image.s3cdn.medo.dev/87kybxnduewx/IMG-884ayo1h6134.png"
                alt="CampusCare AI Logo"
                className="w-24 h-24 xl:w-32 xl:h-32 object-contain"
                data-editor-config="%7B%22defaultSrc%22%3A%22https%3A%2F%2Fmiaoda-conversation-file.s3cdn.medo.dev%2Fuser-87ky41ius5c0%2Fconv-87kybxndueww%2F20251214%2Ffile-8846ktkgrh8g.png%22%2C%22x%22%3A204.79466972351074%2C%22y%22%3A89.91002540588379%2C%22width%22%3A231.43527946472167%2C%22height%22%3A155.21966972351072%2C%22rotate%22%3A0%7D" />
            </div>
            <h1 className="text-4xl xl:text-6xl font-bold text-foreground">
              Welcome to <span className="text-primary">CampusCare AI</span>
            </h1>
            <p className="text-xl xl:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Your intelligent platform for reporting and resolving campus issues with AI-powered
              prioritization and real-time tracking
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {isAuthenticated ? (
                <>
                  <Button size="lg" asChild>
                    <Link to="/report">Report an Issue</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link to="/issues">Track Issues</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" asChild>
                    <Link to="/register">Get Started</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link to="/login">Login</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl xl:text-4xl font-bold text-foreground mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-muted-foreground">
              Everything you need to manage campus issues efficiently
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-border hover:shadow-lg transition-shadow">
                <CardHeader data-href="">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl xl:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple steps to report and resolve campus issues
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
                1
              </div>
              <h3 className="text-xl font-semibold text-foreground">Report Issue</h3>
              <p className="text-muted-foreground">
                Submit a detailed report with photos and location information
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
                2
              </div>
              <h3 className="text-xl font-semibold text-foreground">AI Processing</h3>
              <p className="text-muted-foreground">
                Our AI automatically prioritizes and routes to the right department
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-success text-success-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
                3
              </div>
              <h3 className="text-xl font-semibold text-foreground">Track & Resolve</h3>
              <p className="text-muted-foreground">
                Monitor progress and receive updates until the issue is resolved
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl xl:text-4xl font-bold">Ready to Make a Difference?</h2>
          <p className="text-lg opacity-90">
            Join thousands of students and staff making our campus a better place
          </p>
          {!isAuthenticated && (
            <Button size="lg" variant="secondary" asChild>
              <Link to="/register">Create Your Account</Link>
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
