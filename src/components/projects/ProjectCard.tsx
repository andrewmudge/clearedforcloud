import Link from "next/link";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArrowRight } from "@/components/ui/Icons";
import { formatPeriod } from "@/lib/projects";
import type { Project } from "@/lib/types";
import { getCompetency } from "@/content/competencies";

export function ProjectCard({
  project,
  headingLevel = "h3",
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const highlights = project.competencies
    .slice(0, 4)
    .map((id) => getCompetency(id).label);
  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-line bg-surface p-6 transition-colors hover:border-line-strong sm:p-7">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <StatusBadge status={project.status} />
        <span className="label-mono">{formatPeriod(project.period)}</span>
      </div>
      <Heading className="mt-4 font-serif text-2xl leading-snug font-medium tracking-tight text-ink">
        <Link
          href={`/projects/${project.slug}`}
          className="after:absolute after:inset-0 after:rounded-xl"
        >
          {project.title}
        </Link>
      </Heading>
      <p className="mt-3 leading-relaxed text-ink-muted">{project.tagline}</p>
      <div className="mt-auto" />
      <p className="mt-6 text-sm text-ink-subtle">
        <span className="sr-only">Demonstrates: </span>
        {highlights.join(" · ")}
      </p>
      <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent">
        Read the case study
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </article>
  );
}
