import type { Metadata } from "next";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Container } from "@/components/ui/Container";
import {
  STATUS_DESCRIPTION,
  STATUS_LABEL,
  getProjectsByStatus,
  getSpotlightProject,
} from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Case studies of cloud applications I designed and built on AWS — production systems, prototypes, and the trade-offs behind each.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  const spotlight = getSpotlightProject();
  // The spotlight project gets its own card at the top, so it is not repeated in its status group.
  const groups = getProjectsByStatus()
    .map((g) => ({
      ...g,
      projects: g.projects.filter((p) => p.slug !== spotlight?.slug),
    }))
    .filter((g) => g.projects.length > 0);
  return (
    <Container className="pt-16 sm:pt-24">
      <header className="max-w-3xl">
        <p className="label-mono">Work</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight font-medium tracking-tight text-ink sm:text-5xl">
          Case studies
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-muted">
          Every project here was designed and built by me alone. Each case study
          covers the customer problem, the architecture, the security model, and
          the decisions I made along the way — including the alternatives I
          rejected. Projects are grouped by status, so it is clear what is
          running in production and what is not.
        </p>
      </header>

      {spotlight ? (
        <section aria-labelledby="featured" className="mt-16">
          <h2 id="featured" className="sr-only">
            Featured project
          </h2>
          <ProjectCard project={spotlight} variant="spotlight" />
        </section>
      ) : null}

      {groups.map((group) => (
        <section
          key={group.status}
          aria-labelledby={`group-${group.status}`}
          className="mt-16"
        >
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-line pb-3">
            <h2
              id={`group-${group.status}`}
              className="font-serif text-2xl font-medium text-ink"
            >
              {STATUS_LABEL[group.status]}
            </h2>
            <p className="text-sm text-ink-subtle">
              {STATUS_DESCRIPTION[group.status]}
            </p>
          </div>
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {group.projects.map((project) => (
              <li key={project.slug}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Container>
  );
}
