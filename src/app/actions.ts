'use server';

import {
  suggestResumeImprovements,
  type SuggestResumeImprovementsInput,
} from '@/ai/flows/suggest-resume-improvements';

export async function getAiSuggestions(
  input: SuggestResumeImprovementsInput
): Promise<{ suggestions: string } | { error: string }> {
  try {
    if (!input.jobDescription || !input.missingSkills) {
      return { error: 'Job description and missing skills are required.' };
    }

    // Basic validation
    if (input.jobDescription.length < 50) {
      return { error: 'Job description seems too short.' };
    }

    const result = await suggestResumeImprovements(input);
    if (!result.suggestions) {
      return { error: 'The AI could not generate suggestions for this input.' };
    }
    return { suggestions: result.suggestions };
  } catch (e) {
    console.error('AI suggestion error:', e);
    return { error: 'Failed to generate AI suggestions. Please try again later.' };
  }
}
