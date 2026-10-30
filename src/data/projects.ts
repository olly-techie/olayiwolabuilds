import projectData from "./projects.json";

export type ProjectFact = { value: string; label: string };

export type Project = {
  slug: string;
  title: string;
  category: string;
  /** Hand-written <title> for the static case-study page (<= 60 chars). */
  metaTitle: string;
  /** Hand-written meta/OG description (~120-160 chars). */
  metaDescription: string;
  tools: string;
  image: string;
  link: string;
  year: string;
  role: string;
  summary: string;
  highlights: string[];
  facts: ProjectFact[];
};

/**
 * Content lives in `projects.json` so the Node build step that emits the
 * static case-study pages (`scripts/gen-static-pages.mjs`) reads the exact
 * same data the app renders. Add a project there and it appears in the app,
 * in /work/, in the sitemap and in the build check automatically.
 */
export const projects: Project[] = projectData;

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
