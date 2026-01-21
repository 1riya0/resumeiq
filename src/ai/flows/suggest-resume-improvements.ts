// This file is machine-generated - edit at your own risk!

'use server';

/**
 * @fileOverview Generates tailored resume improvement suggestions based on skill gaps and job description.
 *
 * - suggestResumeImprovements - A function that generates resume improvement suggestions.
 * - SuggestResumeImprovementsInput - The input type for the suggestResumeImprovements function.
 * - SuggestResumeImprovementsOutput - The return type for the suggestResumeImprovements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestResumeImprovementsInputSchema = z.object({
  jobDescription: z
    .string()
    .describe('The job description for the desired role.'),
  missingSkills: z
    .array(z.string())
    .describe('An array of missing skills identified in the resume.'),
});

export type SuggestResumeImprovementsInput = z.infer<
  typeof SuggestResumeImprovementsInputSchema
>;

const SuggestResumeImprovementsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'Tailored suggestions on how to improve the resume, including keyword additions and actionable steps.'
    ),
});

export type SuggestResumeImprovementsOutput = z.infer<
  typeof SuggestResumeImprovementsOutputSchema
>;

export async function suggestResumeImprovements(
  input: SuggestResumeImprovementsInput
): Promise<SuggestResumeImprovementsOutput> {
  return suggestResumeImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestResumeImprovementsPrompt',
  input: {
    schema: SuggestResumeImprovementsInputSchema,
  },
  output: {
    schema: SuggestResumeImprovementsOutputSchema,
  },
  prompt: `You are a resume improvement expert. Based on the job description and the identified missing skills, provide tailored suggestions on how to improve the resume to increase the chances of getting an interview.

Job Description: {{{jobDescription}}}

Missing Skills: {{#each missingSkills}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Suggestions:`,
});

const suggestResumeImprovementsFlow = ai.defineFlow(
  {
    name: 'suggestResumeImprovementsFlow',
    inputSchema: SuggestResumeImprovementsInputSchema,
    outputSchema: SuggestResumeImprovementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
