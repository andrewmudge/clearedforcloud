import { projects } from "@/content/projects";
import type { Project, ProjectStatus } from "./types";

const byOrder = (a: Project, b: Project) => a.order - b.order;

/** Every project that is cleared for publication, in display order. */
export function getPublishedProjects(): Project[] {
  return projects.filter((p) => p.visibility === "public").sort(byOrder);
}

/** The projects featured on the home page, in display order. */
export function getFeaturedProjects(): Project[] {
  return getPublishedProjects().filter((p) => p.featured);
}

/** The single project shown first as a large card, if any. */
export function getSpotlightProject(): Project | undefined {
  return getPublishedProjects().find((p) => p.spotlight);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return getPublishedProjects().find((p) => p.slug === slug);
}

/** Previous and next published projects, for case-study navigation. */
export function getAdjacentProjects(slug: string): {
  previous?: Project;
  next?: Project;
} {
  const list = getPublishedProjects();
  const i = list.findIndex((p) => p.slug === slug);
  if (i === -1) return {};
  return { previous: list[i - 1], next: list[i + 1] };
}

export const STATUS_ORDER: ProjectStatus[] = [
  "production",
  "prototype",
  "concept",
  "archived",
];

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  production: "Production",
  prototype: "Prototype",
  concept: "Concept",
  archived: "Archived",
};

export const STATUS_DESCRIPTION: Record<ProjectStatus, string> = {
  production: "Running with real users",
  prototype: "Built and working, not in general use",
  concept: "Designed, not yet built",
  archived: "Built, no longer operating",
};

/** Published projects grouped by status, in lifecycle order, omitting empty groups. */
export function getProjectsByStatus(): {
  status: ProjectStatus;
  projects: Project[];
}[] {
  const list = getPublishedProjects();
  return STATUS_ORDER.map((status) => ({
    status,
    projects: list.filter((p) => p.status === status),
  })).filter((g) => g.projects.length > 0);
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatYearMonth(ym: string): string {
  const [year, month] = ym.split("-").map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}

export function formatPeriod(period: Project["period"]): string {
  const start = formatYearMonth(period.start);
  if (!period.end) return `${start} – present`;
  const end = formatYearMonth(period.end);
  return start === end ? start : `${start} – ${end}`;
}
