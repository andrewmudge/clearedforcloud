/**
 * Content model for the portfolio.
 *
 * Every page renders from these types. To add, reorder, feature, or hide a
 * project, edit a file in `src/content/projects/` — never the page code.
 * Optional fields render a section only when present, so projects with
 * uneven documentation still produce a clean case study.
 */

/** Lifecycle stage, shown as a badge on every card and case study. */
export type ProjectStatus = "production" | "prototype" | "concept" | "archived";

export type CompetencyId =
  | "cloud-architecture"
  | "serverless"
  | "iam"
  | "authn-authz"
  | "api-security"
  | "data-protection"
  | "secrets-management"
  | "logging-monitoring"
  | "infrastructure-as-code"
  | "multi-account"
  | "cost-optimization"
  | "third-party-integrations"
  | "ai-integration"
  | "security-review";

export interface Competency {
  id: CompetencyId;
  label: string;
  description: string;
}

/** A column in an architecture diagram (e.g. "Client", "AWS account"). */
export interface DiagramLane {
  id: string;
  label: string;
  /** Visual treatment. `boundary` draws a dashed trust boundary. */
  tone?: "neutral" | "boundary" | "external";
  nodes: DiagramNode[];
}

export interface DiagramNode {
  id: string;
  label: string;
  /** Optional second line, e.g. the AWS service behind the label. */
  detail?: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface Diagram {
  title: string;
  /** One-sentence description used as the figure caption. */
  caption: string;
  lanes: DiagramLane[];
  edges: DiagramEdge[];
}

export interface StackLayer {
  layer: string;
  items: string[];
}

export interface SecurityControl {
  control: string;
  implementation: string;
  rationale: string;
}

export interface Decision {
  decision: string;
  alternatives: string[];
  rationale: string;
  tradeoff?: string;
}

export interface Outcome {
  label: string;
  detail: string;
  /** Where the claim can be verified (doc, commit, live URL). Never invented. */
  source: string;
}

export interface Screenshot {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}

interface VideoBase {
  title: string;
  /** Shown under the player. */
  caption?: string;
  durationLabel?: string;
}

/** Embedded from YouTube (youtube-nocookie), loaded only on click. */
export interface YouTubeVideo extends VideoBase {
  youtubeId: string;
}

/** A recording served from /public. Nothing downloads until it plays. */
export interface HostedVideo extends VideoBase {
  src: string;
  /** First frame, shown before playback. */
  poster: string;
  width: number;
  height: number;
}

export type Video = YouTubeVideo | HostedVideo;

export interface ProjectLink {
  label: string;
  href: string;
  kind: "live" | "source" | "article" | "demo";
}

export interface Project {
  slug: string;
  title: string;
  /** One line shown on cards and under the title. */
  tagline: string;
  status: ProjectStatus;
  /** Clarifies the status, e.g. "Public bookings since Nov 2026". */
  statusNote?: string;
  /** `draft` projects are excluded from every page, the sitemap, and the build. */
  visibility: "public" | "draft";
  featured?: boolean;
  /** Shown first, as a large card, on the home and work pages. At most one project, and it must be featured. */
  spotlight?: boolean;
  /** Card thumbnail: a 16:10 capture of the app's landing page. */
  thumbnail?: Screenshot;
  /** Ascending sort order within lists. */
  order: number;
  /** ISO year-month, e.g. "2026-10". Omit `end` for ongoing work. */
  period: { start: string; end?: string };
  role: string;

  summary: string;
  problem: string;
  solution: string;
  contributions: string[];

  architecture?: Diagram;
  infrastructure?: { service: string; purpose: string }[];
  stack: StackLayer[];
  security?: SecurityControl[];
  integrations?: { name: string; purpose: string }[];
  dataFlow?: string[];
  decisions?: Decision[];
  outcomes?: Outcome[];
  media?: { screenshots?: Screenshot[]; videos?: Video[] };
  links?: ProjectLink[];
  lessons?: string[];
  competencies: CompetencyId[];
}
