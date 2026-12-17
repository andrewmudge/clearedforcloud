import type { Competency, CompetencyId } from "@/lib/types";

/**
 * Competencies a project can demonstrate. Only tag a project with a
 * competency when its case study contains concrete evidence of it.
 */
export const competencies: Competency[] = [
  {
    id: "cloud-architecture",
    label: "Cloud architecture",
    description:
      "Service selection, boundaries, and data flow designed around the business requirement.",
  },
  {
    id: "serverless",
    label: "Serverless",
    description:
      "Lambda, API Gateway, Step Functions, and on-demand DynamoDB instead of always-on servers.",
  },
  {
    id: "iam",
    label: "Identity & access management",
    description:
      "Least-privilege IAM, workload identity federation, and role separation.",
  },
  {
    id: "authn-authz",
    label: "Authentication & authorization",
    description:
      "User pools, groups, passkeys, sessions, and server-side ownership checks.",
  },
  {
    id: "api-security",
    label: "API security",
    description:
      "Signed requests, strict schemas, throttling, webhook verification, and SSRF defenses.",
  },
  {
    id: "data-protection",
    label: "Data protection",
    description:
      "Encryption with managed keys, field-level sealing, and keeping sensitive data off servers.",
  },
  {
    id: "secrets-management",
    label: "Secrets management",
    description:
      "Secrets Manager, rotation, and keeping credentials out of code, logs, and chat.",
  },
  {
    id: "logging-monitoring",
    label: "Logging & monitoring",
    description:
      "Alarms, dashboards, audit trails, dead-letter queues, and operational runbooks.",
  },
  {
    id: "infrastructure-as-code",
    label: "Infrastructure as code",
    description:
      "AWS CDK stacks with environment-specific configuration and reviewed diffs.",
  },
  {
    id: "multi-account",
    label: "Multi-account governance",
    description:
      "Separate AWS accounts per environment, IAM Identity Center, and guardrails.",
  },
  {
    id: "cost-optimization",
    label: "Cost optimization",
    description:
      "On-demand pricing, avoiding idle infrastructure, and budget alarms.",
  },
  {
    id: "third-party-integrations",
    label: "Third-party integrations",
    description:
      "Payments, telephony, mail, maps, and data providers integrated behind clear boundaries.",
  },
  {
    id: "ai-integration",
    label: "AI integration",
    description:
      "Language models used inside bounded workflows, with tools that call real business logic.",
  },
  {
    id: "security-review",
    label: "Security review",
    description:
      "Finding, rating, fixing, and documenting vulnerabilities in my own systems.",
  },
];

const byId = new Map(competencies.map((c) => [c.id, c]));

export function getCompetency(id: CompetencyId): Competency {
  const c = byId.get(id);
  if (!c) throw new Error(`Unknown competency: ${id}`);
  return c;
}
