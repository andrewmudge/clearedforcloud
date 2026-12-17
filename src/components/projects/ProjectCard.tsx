import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArrowRight } from "@/components/ui/Icons";
import { formatPeriod } from "@/lib/projects";
import type { Project } from "@/lib/types";
import { getCompetency } from "@/content/competencies";

/**
 * Project card. The whole card is clickable through the title link's overlay.
 * `spotlight` renders a wide card with a large thumbnail, for the one project shown first.
 */
export function ProjectCard({
  project,
  headingLevel = "h3",
  variant = "default",
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
  variant?: "default" | "spotlight";
}) {
  const Heading = headingLevel;
  const spotlight = variant === "spotlight";
  const highlights = project.competencies
    .slice(0, 4)
    .map((id) => getCompetency(id).label);
  const thumb = project.thumbnail;

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-line-strong ${
        spotlight ? "lg:grid lg:grid-cols-[1.15fr_1fr]" : ""
      }`}
    >
      {thumb ? (
        <div
          className={
            spotlight
              ? "border-b border-line bg-sunken p-4 sm:p-6 lg:flex lg:items-center lg:border-r lg:border-b-0 lg:p-8"
              : "aspect-[16/10] overflow-hidden border-b border-line bg-sunken"
          }
        >
          {/* Decorative: the title and tagline below describe the project. */}
          <Image
            src={thumb.src}
            alt=""
            width={thumb.width}
            height={thumb.height}
            className={
              spotlight
                ? "aspect-[16/10] w-full rounded-md border border-line object-cover object-top shadow-sm"
                : "size-full object-cover object-top"
            }
          />
        </div>
      ) : null}

      <div
        className={`flex flex-1 flex-col ${spotlight ? "p-6 sm:p-8 lg:p-10" : "p-6 sm:p-7"}`}
      >
        {spotlight ? (
          <p className="label-mono mb-4 text-accent">Featured project</p>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusBadge status={project.status} />
          <span className="label-mono">{formatPeriod(project.period)}</span>
        </div>
        <Heading
          className={`mt-4 font-serif leading-snug font-medium tracking-tight text-ink ${
            spotlight ? "text-3xl sm:text-4xl" : "text-2xl"
          }`}
        >
          <Link
            href={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:rounded-xl"
          >
            {project.title}
          </Link>
        </Heading>
        <p
          className={`mt-3 leading-relaxed text-ink-muted ${spotlight ? "text-lg" : ""}`}
        >
          {project.tagline}
        </p>
        {spotlight && project.statusNote ? (
          <p className="mt-4 text-sm leading-relaxed text-ink-subtle">
            {project.statusNote}
          </p>
        ) : null}
        <div className="mt-auto" />
        <p className="mt-6 text-sm text-ink-subtle">
          <span className="sr-only">Demonstrates: </span>
          {highlights.join(" · ")}
        </p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent">
          Read the case study
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
