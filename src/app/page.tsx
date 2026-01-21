import { ResumeAnalyzer } from '@/components/resume-analyzer';

export default function Home() {
  return (
    <div className="container max-w-7xl py-8 md:py-12">
      <section className="text-center">
        <h1 className="font-headline text-3xl font-bold tracking-tighter md:text-5xl lg:text-6xl">
          Optimize Your Resume with AI
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-lg text-muted-foreground">
          Paste your resume and a job description to get an instant analysis of
          your skill match and AI-powered tips to land the interview.
        </p>
      </section>
      <ResumeAnalyzer />
    </div>
  );
}
