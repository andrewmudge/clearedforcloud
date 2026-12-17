import Link from "next/link";
import { nav, site } from "@/content/site";
import { GitHubIcon, LinkedInIcon, MailIcon } from "@/components/ui/Icons";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-3">
        <div>
          <p className="font-serif text-lg text-ink">{site.name}</p>
          <p className="mt-2 max-w-xs text-sm text-ink-muted">
            Cloud solutions, security-minded architecture, and clear
            explanations.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="space-y-2 text-sm">
            {nav.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-ink-muted hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="space-y-2 text-sm">
          <li>
            <a
              href={`mailto:${site.email}`}
              className="inline-flex items-center gap-2 text-ink-muted hover:text-ink"
            >
              <MailIcon className="size-4" /> {site.email}
            </a>
          </li>
          <li>
            <a
              href={site.social.linkedin}
              className="inline-flex items-center gap-2 text-ink-muted hover:text-ink"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedInIcon className="size-4" /> LinkedIn
            </a>
          </li>
          <li>
            <a
              href={site.social.github}
              className="inline-flex items-center gap-2 text-ink-muted hover:text-ink"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHubIcon className="size-4" /> GitHub
            </a>
          </li>
        </ul>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto w-full max-w-6xl px-5 py-6 text-xs text-ink-subtle sm:px-8">
          © {new Date().getFullYear()} {site.name}. Built with Next.js as a
          static site.
        </p>
      </div>
    </footer>
  );
}
