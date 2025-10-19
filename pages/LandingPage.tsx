import React, { useState } from 'react';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, Spinner } from '../components/ui';

interface LandingPageProps {
  onLogin: (email: string) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    await onLogin(email);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tighter">
            Build Your Perfect Resume with AI
          </h1>
          <p className="text-lg text-muted-foreground">
            Leverage the power of Gemini to generate professional, tailored resumes in minutes. Just provide your details, and let our AI craft the perfect summary, bullet points, and skills section for you.
          </p>
          <ul className="space-y-2 text-muted-foreground">
            <li className="flex items-center"><CheckIcon className="mr-2 h-5 w-5 text-primary/80" /> AI-Powered Content Generation</li>
            <li className="flex items-center"><CheckIcon className="mr-2 h-5 w-5 text-primary/80" /> Professional Templates</li>
            <li className="flex items-center"><CheckIcon className="mr-2 h-5 w-5 text-primary/80" /> "Humanize" for a Personal Touch</li>
          </ul>
        </div>
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Login or sign up to start building your resume.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Spinner className="mr-2 h-4 w-4"/> : null}
                {isLoading ? 'Logging in...' : 'Login / Sign Up'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const CheckIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="20 6 9 17 4 12"/></svg>
)

export default LandingPage;
