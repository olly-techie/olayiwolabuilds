export type CvVariant = {
  id: string;
  label: string;
  blurb: string;
  href: string;
};

/** Both PDFs are generated from cv/olayiwola-abdullah_CV.html by cv/build.mjs. */
export const cvVariants: CvVariant[] = [
  {
    id: "fullstack",
    label: "Full-stack · frontend",
    blurb: "Frontend-heavy full-stack: React, TypeScript, UI performance.",
    href: "/olayiwola-abdullah_CV.pdf",
  },
  {
    id: "ai",
    label: "AI / LLM",
    blurb: "LLM integrations, AI workflows and product engineering.",
    href: "/olayiwola-abdullah-ai_CV.pdf",
  },
];
