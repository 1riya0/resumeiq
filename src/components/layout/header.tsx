import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Briefcase } from 'lucide-react';
import { ResumeIqLogoIcon } from '@/components/icons';

const ResumeIqLogo = () => (
  <Link
    href="/"
    className="flex items-center gap-2"
    aria-label="ResumeIQ Home"
  >
    <ResumeIqLogoIcon className="h-8 w-8 text-primary" />
    <span className="text-xl font-bold tracking-tight text-foreground">
      ResumeIQ
    </span>
  </Link>
);

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card">
      <div className="container flex h-16 max-w-7xl items-center justify-between">
        <ResumeIqLogo />
        <nav>
          <Button asChild variant="ghost">
            <Link href="/recruiter">
              <Briefcase className="mr-2 h-4 w-4" />
              Recruiter Tools
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
