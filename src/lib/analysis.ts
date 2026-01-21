import { SKILL_KEYWORDS } from './skills';

const extractSkills = (text: string): string[] => {
  if (!text) return [];
  const lowercasedText = text.toLowerCase();
  const foundSkills = new Set<string>();

  SKILL_KEYWORDS.forEach((skill) => {
    // Using a regex with word boundaries to avoid partial matches (e.g., 'go' in 'golang').
    // Special characters in skills like 'c#' or '.net' need to be escaped.
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSkill}\\b`, 'gi');
    if (lowercasedText.match(regex)) {
      foundSkills.add(skill);
    }
  });

  return Array.from(foundSkills);
};

export const analyzeResume = (resumeText: string, jobDescriptionText: string) => {
  if (!resumeText || !jobDescriptionText) {
    return null;
  }

  const resumeSkills = extractSkills(resumeText);
  const jobSkills = extractSkills(jobDescriptionText);

  // For this implementation, we consider all skills from the job description as required.
  // A more advanced version could parse "Required" vs. "Preferred" sections.
  const requiredSkills = jobSkills;

  const matchedSkills = resumeSkills.filter((skill) =>
    requiredSkills.includes(skill)
  );
  const missingSkills = requiredSkills.filter(
    (skill) => !resumeSkills.includes(skill)
  );

  const matchScore =
    requiredSkills.length > 0
      ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
      : 100; // If JD has no identifiable skills, we assume a perfect match for this simplified analysis.

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    requiredSkills,
  };
};

export type AnalysisResult = ReturnType<typeof analyzeResume>;
