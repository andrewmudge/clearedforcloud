import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArchitectureDiagram } from "@/components/case-study/ArchitectureDiagram";
import { CompetencyList } from "@/components/case-study/CompetencyList";
import { DecisionRecord } from "@/components/case-study/DecisionRecord";
import { InfrastructureTable } from "@/components/case-study/InfrastructureTable";
import { MediaGallery } from "@/components/case-study/MediaGallery";
import { Outcomes } from "@/components/case-study/Outcomes";
import { SecurityControls } from "@/components/case-study/SecurityControls";
import { TechStack } from "@/components/case-study/TechStack";
import { VideoFacade } from "@/components/case-study/VideoFacade";
import { Container } from "@/components/ui/Container";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  formatPeriod,
  getAdjacentProjects,
  getProjectBySlug,
  getPublishedProjects,
} from "@/lib/projects";
import type { Project } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.tagline,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: project.title,
      description: project.tagline,
      url: `/projects/${project.slug}`,
      type: "article",
    },
  };
}

interface SectionDef {
  id: string;
  title: string;
  render: () => ReactNode;
}

function buildSections(p: Project): SectionDef[] {
  const sections: (SectionDef | false | undefined)[] = [
    !!p.media?.screenshots?.length && {
      id: "screenshots",
      title: "Screenshots",
      render: () => <MediaGallery screenshots={p.media!.screenshots!} />,
    },
    {
      id: "problem",
      title: "The problem",
      render: () => <p className="prose-brief text-lg">{p.problem}</p>,
    },
    {
      id: "solution",
      title: "The solution",
      render: () => <p className="prose-brief text-lg">{p.solution}</p>,
    },
    {
      id: "role",
      title: "My role",
      render: () => (
        <div className="prose-brief">
          <p>
            <strong>{p.role}.</strong>
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-line-strong">
            {p.contributions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      ),
    },
    p.architecture && {
      id: "architecture",
      title: "Architecture",
      render: () => (
        <ArchitectureDiagram
          diagram={p.architecture!}
          id={`diagram-${p.slug}`}
        />
      ),
    },
    !!p.infrastructure?.length && {
      id: "infrastructure",
      title: "Cloud infrastructure",
      render: () => <InfrastructureTable items={p.infrastructure!} />,
    },
    {
      id: "stack",
      title: "Technology",
      render: () => <TechStack stack={p.stack} />,
    },
    !!p.security?.length && {
      id: "security",
      title: "Security and identity",
      render: () => <SecurityControls controls={p.security!} />,
    },
    !!(p.integrations?.length || p.dataFlow?.length) && {
      id: "data-flow",
      title: "Data flow and integrations",
      render: () => (
        <div className="grid gap-10 lg:grid-cols-2">
          {p.dataFlow?.length ? (
            <div>
              <h3 className="label-mono mb-4">How data moves</h3>
              <ol className="space-y-3">
                {p.dataFlow.map((step, i) => (
                  <li key={i} className="flex gap-4 text-ink-muted">
                    <span className="font-mono text-sm text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
          {p.integrations?.length ? (
            <div>
              <h3 className="label-mono mb-4">Third-party integrations</h3>
              <dl className="space-y-4">
                {p.integrations.map((i) => (
                  <div key={i.name}>
                    <dt className="font-medium text-ink">{i.name}</dt>
                    <dd className="mt-1 leading-relaxed text-ink-muted">
                      {i.purpose}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      ),
    },
    !!p.decisions?.length && {
      id: "decisions",
      title: "Decisions and trade-offs",
      render: () => <DecisionRecord decisions={p.decisions!} />,
    },
    !!p.outcomes?.length && {
      id: "outcomes",
      title: "Business value",
      render: () => <Outcomes outcomes={p.outcomes!} />,
    },
    !!p.media?.videos?.length && {
      id: "demo",
      title: "Demonstration",
      render: () => (
        <div className="grid gap-6">
          {p.media!.videos!.map((v) => (
            <VideoFacade key={v.youtubeId} video={v} />
          ))}
        </div>
      ),
    },
    !!p.lessons?.length && {
      id: "lessons",
      title: "Lessons learned",
      render: () => (
        <ul className="prose-brief list-disc space-y-3 pl-5 marker:text-line-strong">
          {p.lessons!.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      ),
    },
  ];
  return sections.filter((s): s is SectionDef => Boolean(s));
}

export default async function CaseStudyPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const sections = buildSections(project);
  const { previous, next } = getAdjacentProjects(project.slug);

  return (
    <article>
      <Container className="pt-12 sm:pt-16">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" /> All case studies
        </Link>

        <header className="mt-8 max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <StatusBadge status={project.status} />
            <span className="label-mono">{formatPeriod(project.period)}</span>
          </div>
          <h1 className="mt-5 font-serif text-4xl leading-tight font-medium tracking-tight text-ink sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 text-xl leading-relaxed text-ink-muted">
            {project.tagline}
          </p>
          {project.statusNote ? (
            <p className="mt-3 text-sm text-ink-subtle">{project.statusNote}</p>
          ) : null}
          {project.links?.length ? (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {project.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-flex items-center gap-1 text-sm text-accent"
                  >
                    {l.label}
                    <ArrowUpRight className="size-3.5" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </header>

        <section
          aria-labelledby="summary-heading"
          className="mt-12 rounded-xl border border-line bg-surface p-6 sm:p-8"
        >
          <h2 id="summary-heading" className="label-mono">
            Executive summary
          </h2>
          <p className="mt-3 max-w-4xl font-serif text-xl leading-relaxed text-ink sm:text-2xl">
            {project.summary}
          </p>
          <div className="mt-6 border-t border-line pt-5">
            <p className="label-mono mb-3">Demonstrates</p>
            <CompetencyList ids={project.competencies} />
          </div>
        </section>

        <nav aria-label="On this page" className="mt-8">
          <p className="label-mono mb-3">On this page</p>
          <ul className="flex flex-wrap gap-2 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="block rounded-md border border-line px-3 py-1.5 text-ink-muted transition-colors hover:border-ink hover:text-ink"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-20 space-y-20">
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-heading`}
              className="scroll-mt-24"
            >
              <h2
                id={`${s.id}-heading`}
                className="mb-6 font-serif text-3xl font-medium tracking-tight text-ink"
              >
                {s.title}
              </h2>
              {s.render()}
            </section>
          ))}
        </div>
      </Container>

      <Container className="mt-24">
        <nav
          aria-label="More case studies"
          className="grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
        >
          {previous ? (
            <Link
              href={`/projects/${previous.slug}`}
              className="group -m-2 rounded-lg p-2"
            >
              <span className="label-mono inline-flex items-center gap-2">
                <ArrowLeft className="size-3.5" /> Previous
              </span>
              <span className="mt-1 block font-serif text-xl text-ink group-hover:text-accent">
                {previous.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/projects/${next.slug}`}
              className="group -m-2 rounded-lg p-2 sm:text-right"
            >
              <span className="label-mono inline-flex items-center gap-2">
                Next <ArrowRight className="size-3.5" />
              </span>
              <span className="mt-1 block font-serif text-xl text-ink group-hover:text-accent">
                {next.title}
              </span>
            </Link>
          ) : null}
        </nav>
      </Container>
    </article>
  );
}
