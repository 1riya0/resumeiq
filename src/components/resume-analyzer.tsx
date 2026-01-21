'use client';

import { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from 'recharts';
import {
  FileText,
  Briefcase,
  Loader2,
  Gauge,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  UploadCloud,
  Link as LinkIcon,
} from 'lucide-react';

import { analyzeResume, type AnalysisResult } from '@/lib/analysis';
import { getAiSuggestions } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from './ui/skeleton';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';

type FullAnalysisResult = AnalysisResult & {
  aiSuggestions: string;
};

const ResultCard = ({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-lg">
        {icon}
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export function ResumeAnalyzer() {
  const [resumeText, setResumeText] = useState('');
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [resumeLink, setResumeLink] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] =
    useState<FullAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setResumeFile(file);
      setResumeLink('');

      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          setResumeText(text);
          toast({
            title: 'File Loaded',
            description: 'The content of your .txt file has been loaded.',
          });
        };
        reader.readAsText(file);
      } else {
        setResumeText('');
      }
    }
  };

  const handleLinkChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setResumeLink(event.target.value);
    setResumeFile(null);
    setResumeText('');
  };

  const handleAnalyze = async () => {
    const hasJobDesc = !!jobDescriptionText;
    const hasResumeInput = !!resumeText || !!resumeFile || !!resumeLink;

    if (!hasResumeInput || !hasJobDesc) {
      toast({
        title: 'Missing Information',
        description: 'Please provide both your resume and the job description.',
        variant: 'destructive',
      });
      return;
    }

    if (resumeLink) {
      toast({
        title: 'Feature Coming Soon!',
        description: 'Link analysis is not yet implemented.',
        variant: 'destructive',
      });
      return;
    }

    if (resumeFile && resumeFile.type !== 'text/plain') {
      toast({
        title: 'Unsupported File Type',
        description: `We can't analyze "${resumeFile.name}" in the browser yet. Please upload a .txt file.`,
        variant: 'destructive',
      });
      return;
    }

    if (!resumeText) {
      toast({
        title: 'No Resume Content',
        description:
          'Could not find any text to analyze. Please upload a .txt file.',
        variant: 'destructive',
      });
      return;
    }
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const localAnalysis = analyzeResume(resumeText, jobDescriptionText);

      if (!localAnalysis || localAnalysis.requiredSkills.length === 0) {
        toast({
          title: 'Analysis Incomplete',
          description:
            'Could not extract required skills from the job description. Please try a different one.',
          variant: 'destructive',
        });
        setIsLoading(false);
        return;
      }

      const aiResult = await getAiSuggestions({
        jobDescription: jobDescriptionText,
        missingSkills: localAnalysis.missingSkills,
      });

      if ('error' in aiResult) {
        throw new Error(aiResult.error);
      }

      setAnalysisResult({
        ...localAnalysis,
        aiSuggestions: aiResult.suggestions,
      });
    } catch (error) {
      toast({
        title: 'An Error Occurred',
        description:
          error instanceof Error ? error.message : 'Analysis failed.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const score = analysisResult?.matchScore ?? 0;
  const chartData = [
    { name: 'Match', value: score },
    { name: 'Gap', value: 100 - score },
  ];
  const chartColors = ['hsl(var(--primary))', 'hsl(var(--muted))'];
  const accentColor = 'hsl(var(--accent))';

  return (
    <section className="mt-8 space-y-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText />
              Your Resume
            </CardTitle>
            <CardDescription>
              Upload a .txt file or provide a link. Other file types are coming
              soon!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">
                  <UploadCloud className="mr-2 h-4 w-4" />
                  Upload File
                </TabsTrigger>
                <TabsTrigger value="link">
                  <LinkIcon className="mr-2 h-4 w-4" />
                  Paste Link
                </TabsTrigger>
              </TabsList>
              <TabsContent value="upload" className="mt-4">
                <div className="space-y-2">
                  <Input
                    id="resume-file"
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.txt"
                  />
                  <p className="text-xs text-muted-foreground">
                    Supported: .txt (in-browser). Coming soon: .pdf, .doc, .docx
                  </p>
                </div>
              </TabsContent>
              <TabsContent value="link" className="mt-4">
                <div className="space-y-2">
                  <Input
                    type="url"
                    placeholder="https://example.com/your-resume.pdf"
                    value={resumeLink}
                    onChange={handleLinkChange}
                  />
                  <p className="text-xs text-muted-foreground">
                    e.g., a link to a PDF or Google Doc (coming soon).
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase />
              Job Description
            </CardTitle>
            <CardDescription>
              Paste the target job description here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Paste the job description..."
              className="h-64 text-sm"
              value={jobDescriptionText}
              onChange={(e) => setJobDescriptionText(e.target.value)}
            />
          </CardContent>
        </Card>
      </div>

      <div className="text-center">
        <Button size="lg" onClick={handleAnalyze} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            'Analyze Now'
          )}
        </Button>
      </div>
      <div
        className="scroll-mt-20"
        ref={(el) => {
          if ((isLoading || analysisResult) && el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }}
      >
        {isLoading && (
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent className="flex items-center justify-center">
                <Skeleton className="h-40 w-40 rounded-full" />
              </CardContent>
            </Card>
            <Card className="md:col-span-2">
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          </div>
        )}

        {analysisResult && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-1">
              <ResultCard
                icon={<Gauge className="text-primary" />}
                title="Match Score"
              >
                <div className="relative h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <RechartsTooltip
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{
                          background: 'hsl(var(--background))',
                          borderRadius: 'var(--radius)',
                          borderColor: 'hsl(var(--border))',
                        }}
                      />
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        cornerRadius={5}
                      >
                        {chartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={chartColors[index % chartColors.length]}
                            stroke={chartColors[index % chartColors.length]}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-5xl font-bold font-headline">
                      {analysisResult.matchScore}
                      <span className="text-2xl text-muted-foreground">%</span>
                    </p>
                    <p className="text-sm text-muted-foreground">Match</p>
                  </div>
                </div>
              </ResultCard>
            </div>
            <div className="space-y-6 lg:col-span-2">
              <ResultCard
                icon={<Sparkles style={{ color: accentColor }} />}
                title="AI-Powered Suggestions"
              >
                <div
                  className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground"
                  dangerouslySetInnerHTML={{
                    __html: analysisResult.aiSuggestions.replace(
                      /\n/g,
                      '<br />'
                    ),
                  }}
                />
              </ResultCard>
              <ResultCard
                icon={<CheckCircle2 className="text-green-600" />}
                title="Skill Analysis"
              >
                <Accordion type="single" collapsible defaultValue="item-2">
                  <AccordionItem value="item-1">
                    <AccordionTrigger>
                      Matched Skills (
                      {analysisResult.matchedSkills.length})
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="flex flex-wrap gap-2">
                        {analysisResult.matchedSkills.length > 0 ? (
                          analysisResult.matchedSkills.map((skill) => (
                            <Badge
                              key={skill}
                              variant="secondary"
                              className="bg-green-100 text-green-800"
                            >
                              {skill}
                            </Badge>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            No skills matched.
                          </p>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-2">
                    <AccordionTrigger>
                      <span className="flex items-center gap-2">
                        <AlertCircle className="text-destructive" />
                        Missing Skills ({analysisResult.missingSkills.length})
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="flex flex-wrap gap-2">
                        {analysisResult.missingSkills.length > 0 ? (
                          analysisResult.missingSkills.map((skill) => (
                            <Badge key={skill} variant="destructive">
                              {skill}
                            </Badge>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            Great job! No missing skills found.
                          </p>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </ResultCard>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
