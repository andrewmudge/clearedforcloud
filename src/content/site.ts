/**
 * Site-wide settings. The canonical URL resolves in this order:
 * 1. NEXT_PUBLIC_SITE_URL (set this once a custom domain exists)
 * 2. VERCEL_PROJECT_PRODUCTION_URL (set automatically by Vercel at build time)
 * 3. localhost, for local development
 */
function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const site = {
  name: "Andrew Mudge",
  brand: "Cleared for Cloud",
  title: "Andrew Mudge · Cloud solutions builder",
  description:
    "Former Marine Corps F-35B pilot who designs, secures, and ships cloud systems on AWS — with case studies covering architecture, identity, data protection, and the trade-offs behind each decision.",
  url: resolveSiteUrl(),
  email: "mudge.andrew@gmail.com",
  social: {
    linkedin: "https://www.linkedin.com/in/andrew-mudge-78274133a/",
    github: "https://github.com/andrewmudge",
  },
  /** Set to a path in /public (e.g. "/andrew-mudge-resume.pdf") to show résumé links. */
  resumeHref: undefined as string | undefined,
} as const;

export const nav = [
  { label: "Work", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
] as const;
