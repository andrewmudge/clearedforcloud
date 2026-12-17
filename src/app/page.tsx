import Image from "next/image";
import Link from "next/link";
import profilePic from "../../public/profile.webp";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import {
  ArrowRight,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
} from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { approach, experience, hero, proofPoints } from "@/content/profile";
import { site } from "@/content/site";
import {
  getFeaturedProjects,
  getPublishedProjects,
  getSpotlightProject,
} from "@/lib/projects";

export default function HomePage() {
  const spotlight = getSpotlightProject();
  const featured = getFeaturedProjects().filter((p) => !p.spotlight);
  const total = getPublishedProjects().length;

  return (
    <>
      {/* Hero: who, what, why — the 30-second read */}
      <Container as="section" className="pt-16 pb-20 sm:pt-24">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_17rem]">
          <div>
            <p className="label-mono">{hero.eyebrow}</p>
            <h1 className="mt-5 max-w-4xl font-serif text-4xl leading-[1.1] font-medium tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]">
              {hero.headline}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-muted">
              {hero.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/projects">
                See the case studies <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="/about" variant="secondary">
                About me
              </ButtonLink>
              {site.resumeHref ? (
                <ButtonLink href={site.resumeHref} variant="secondary" external>
                  Résumé (PDF)
                </ButtonLink>
              ) : null}
            </div>
          </div>
          <div className="hidden lg:block">
            <Image
              src={profilePic}
              alt="Portrait of Andrew Mudge"
              sizes="17rem"
              className="aspect-[4/5] w-full rounded-xl border border-line object-cover"
            />
          </div>
        </div>

        <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6">
          {hero.credentials.map((c) => (
            <li key={c} className="flex items-center gap-2 text-sm text-ink">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-accent"
              />
              {c}
            </li>
          ))}
        </ul>
      </Container>

      {/* Proof points — each links to its evidence */}
      <section
        aria-labelledby="proof-heading"
        className="border-y border-line bg-surface"
      >
        <Container className="py-14">
          <h2 id="proof-heading" className="sr-only">
            Highlights
          </h2>
          <ul className="grid gap-10 md:grid-cols-3">
            {proofPoints.map((p) => (
              <li key={p.value}>
                <p className="font-serif text-2xl font-medium text-ink">
                  {p.value}
                </p>
                <p className="mt-2 leading-relaxed text-ink-muted">{p.label}</p>
                <Link
                  href={p.href}
                  className="link-underline mt-3 inline-block text-sm text-accent"
                >
                  See the evidence
                  <span className="sr-only">: {p.value}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Featured work */}
      <Container as="section" className="pt-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Selected work" title="Case studies">
            What I built, why each design choice was made, and what I would do
            differently.
          </SectionHeading>
          <Link href="/projects" className="link-underline text-sm text-accent">
            All {total} projects
          </Link>
        </div>
        {spotlight ? (
          <div className="mt-12">
            <ProjectCard project={spotlight} variant="spotlight" />
          </div>
        ) : null}
        <ul className="mt-6 grid gap-6 md:grid-cols-2">
          {featured.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </Container>

      {/* How I work */}
      <Container as="section" className="pt-24">
        <SectionHeading eyebrow="Approach" title="How I work">
          The same loop on every project: understand the problem, choose
          deliberately, build it properly, and keep it running honestly.
        </SectionHeading>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
          {approach.map((a, i) => (
            <li key={a.step} className="bg-surface p-6">
              <p className="label-mono">
                {String(i + 1).padStart(2, "0")} · {a.step}
              </p>
              <p className="mt-3 font-medium text-ink">{a.summary}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {a.example}
              </p>
            </li>
          ))}
        </ol>
      </Container>

      {/* Background snapshot */}
      <Container as="section" className="pt-24">
        <SectionHeading
          eyebrow="Background"
          title="From the cockpit to the cloud"
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {experience.map((e) => (
            <div
              key={e.organization}
              className="rounded-xl border border-line bg-surface p-6"
            >
              <p className="label-mono">{e.period}</p>
              <h3 className="mt-2 font-serif text-xl font-medium text-ink">
                {e.organization}
              </h3>
              <p className="text-sm text-ink-muted">{e.role}</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                {e.points[0]}
              </p>
            </div>
          ))}
        </div>
        <Link
          href="/about"
          className="link-underline mt-6 inline-flex items-center gap-2 text-sm text-accent"
        >
          Full background, education, and certification{" "}
          <ArrowRight className="size-4" />
        </Link>
      </Container>

      {/* Contact */}
      <Container as="section" className="pt-24">
        <div
          id="contact"
          className="rounded-2xl border border-line bg-surface px-6 py-12 sm:px-12"
        >
          <SectionHeading eyebrow="Contact" title="Let's talk">
            The fastest way to reach me is email. I’m also on LinkedIn, and the
            public code is on GitHub.
          </SectionHeading>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={`mailto:${site.email}`}>
              <MailIcon className="size-4" /> {site.email}
            </ButtonLink>
            <ButtonLink
              href={site.social.linkedin}
              variant="secondary"
              external
            >
              <LinkedInIcon className="size-4" /> LinkedIn
            </ButtonLink>
            <ButtonLink href={site.social.github} variant="secondary" external>
              <GitHubIcon className="size-4" /> GitHub
            </ButtonLink>
          </div>
        </div>
      </Container>
    </>
  );
}
