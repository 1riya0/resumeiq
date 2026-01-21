'use client';

import { useState } from 'react';
import {
  Briefcase,
  FileText,
  Loader2,
  PlusCircle,
  Trash2,
  UploadCloud,
  Link as LinkIcon,
} from 'lucide-react';

import { analyzeResume } from '@/lib/analysis';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type Candidate = {
  id: number;
  name: string;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
};

export default function RecruiterPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resumeLink, setResumeLink] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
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
            description: 'The content of the .txt file has been loaded.',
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

  const handleAddCandidate = () => {
    const hasJobDesc = !!jobDescription;
    const hasResumeInput = !!resumeText || !!resumeFile || !!resumeLink;
    const hasCandidateName = !!candidateName;

    if (!hasJobDesc || !hasResumeInput || !hasCandidateName) {
      toast({
        title: 'Missing Information',
        description:
          'Please provide a job description, candidate name, and resume.',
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
    try {
      const analysis = analyzeResume(resumeText, jobDescription);
      if (analysis && analysis.requiredSkills.length > 0) {
        const newCandidate: Candidate = {
          id: Date.now(),
          name: candidateName,
          score: analysis.matchScore,
          matchedSkills: analysis.matchedSkills,
          missingSkills: analysis.missingSkills,
        };
        setCandidates(
          (prev) => [...prev, newCandidate].sort((a, b) => b.score - a.score)
        );
        setCandidateName('');
        setResumeText('');
        setResumeFile(null);
        setResumeLink('');
        const fileInput = document.getElementById(
          'resume-file-recruiter'
        ) as HTMLInputElement;
        if (fileInput) {
          fileInput.value = '';
        }
      } else {
        toast({
          title: 'Analysis Incomplete',
          description:
            'Could not extract required skills from the job description. Please try a different one.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Analysis Failed',
        description:
          error instanceof Error
            ? error.message
            : 'Could not analyze the resume.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveCandidate = (id: number) => {
    setCandidates((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="container max-w-7xl py-8 md:py-12">
      <section className="text-center">
        <h1 className="font-headline text-3xl font-bold tracking-tighter md:text-5xl">
          Recruiter Dashboard
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-lg text-muted-foreground">
          Quickly screen and rank candidates by analyzing their resumes against
          your job description.
        </p>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="grid gap-8 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" /> Job Description
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Paste the job description here..."
                className="min-h-[200px] text-sm"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PlusCircle className="h-5 w-5" /> Add Candidate
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Candidate Name"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
              />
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
                      id="resume-file-recruiter"
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.txt"
                    />
                    <p className="text-xs text-muted-foreground">
                      Supported: .txt (in-browser). Coming soon: .pdf, .doc,
                      .docx
                    </p>
                  </div>
                </TabsContent>
                <TabsContent value="link" className="mt-4">
                  <div className="space-y-2">
                    <Input
                      type="url"
                      placeholder="https://example.com/resume.pdf"
                      value={resumeLink}
                      onChange={handleLinkChange}
                    />
                    <p className="text-xs text-muted-foreground">
                      e.g., a link to a PDF or Google Doc (coming soon).
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
              <Button
                onClick={handleAddCandidate}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Analyze and Add
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" /> Candidate Ranking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TooltipProvider>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">Rank</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="text-right w-[100px]">
                        Score
                      </TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {candidates.length > 0 ? (
                      candidates.map((candidate, index) => (
                        <TableRow key={candidate.id}>
                          <TableCell className="font-medium">
                            {index + 1}
                          </TableCell>
                          <TableCell>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="cursor-pointer font-medium">
                                  {candidate.name}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="bottom" align="start">
                                <div className="p-2 max-w-xs text-sm">
                                  <p className="font-semibold">
                                    Matched Skills:
                                  </p>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {candidate.matchedSkills.length > 0
                                      ? candidate.matchedSkills.map(
                                          (skill) => (
                                            <Badge
                                              key={skill}
                                              variant="secondary"
                                            >
                                              {skill}
                                            </Badge>
                                          )
                                        )
                                      : 'None'}
                                  </div>
                                  <p className="font-semibold mt-2">
                                    Missing Skills:
                                  </p>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {candidate.missingSkills.length > 0
                                      ? candidate.missingSkills.map(
                                          (skill) => (
                                            <Badge
                                              key={skill}
                                              variant="destructive"
                                            >
                                              {skill}
                                            </Badge>
                                          )
                                        )
                                      : 'None'}
                                  </div>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TableCell>
                          <TableCell className="text-right font-mono text-lg">
                            {candidate.score}%
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleRemoveCandidate(candidate.id)
                              }
                            >
                              <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="h-24 text-center text-muted-foreground"
                        >
                          No candidates analyzed yet.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TooltipProvider>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
