# **App Name**: ResumeIQ

## Core Features:

- Resume Upload & Parsing: Upload and parse resumes from PDF or text formats.
- Job Description Input: Input job descriptions via pasting text.
- Skill Extraction & Matching: Extract skills from the resume and job description using a predefined skill dictionary and DSA-based string matching for accurate keyword detection.
- Match Score Calculation: Compute an overall match percentage based on matched required and optional skills.
- Skill Gap Analysis: Identify missing required skills in the resume compared to the job description.
- Improvement Suggestions Tool: Generate tailored resume improvement suggestions using generative AI based on the skill gap analysis, including keyword additions. The LLM tool uses reasoning to incorporate missing skills into actionable steps.
- Rank Resumes (Recruiter): Rank resumes to shortlist candidates faster. Recruiter Feature

## Style Guidelines:

- Primary color: Deep blue (#2E3192), symbolizing professionalism and trust.
- Background color: Light gray (#EAEAEA), providing a neutral backdrop for clear content presentation.
- Accent color: Teal (#008080), highlighting key action items and important suggestions.
- Body text and headline font: 'Inter', a grotesque-style sans-serif with a modern look.
- Clean, three-step user flow: upload resume, paste job description, review analysis. The UI should have clearly defined sections.
- Use distinct, meaningful icons representing various skills and improvement areas, to reinforce text information.
- Use subtle transition effects to give feedback to the user, such as when skills are successfully identified or matches are made. Focus on creating a fluid, efficient UX, by reducing wait times.