import type { SVGProps } from 'react';

export function ResumeIqLogoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2H4Z" />
      <path d="M15 2v20" />
      <path d="m9 7 3 3 3-3" />
      <path d="m9 17 3-3 3 3" />
    </svg>
  );
}
