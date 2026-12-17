import type { Project } from "@/lib/types";

export const wingmanHomeCare = {
  slug: "wingman-home-care",
  title: "Wingman Home Care",
  tagline:
    "Website and family portal for a veteran-led home care agency, with health data protected end to end.",
  status: "archived",
  statusNote:
    "Website and family portal deployed 2025–2026; taken offline after I no longer owned the agency",
  visibility: "public",
  featured: false,
  thumbnail: {
    src: "/projects/wingman-home-care/thumb.webp",
    alt: "Wingman Home Care home page.",
    width: 800,
    height: 500,
  },
  order: 5,
  period: { start: "2025-11", end: "2026-07" },
  role: "Founder · sole architect and developer",

  summary:
    "A public website and a private family portal for a non-medical home care agency I founded. Families sign in to see their loved one's visit schedule and caregiver activity, pulled from the agency's care-management system. Because the portal handles health information, the AWS backend was designed around encryption with a dedicated KMS key, audit logging of data access, and invite-only accounts.",

  problem:
    "Families arranging home care for a parent want to know who is coming, when, and what happened during each visit. The agency's care-management software holds that information but is built for staff, not families. Any family-facing view of it handles protected health information, so convenience could not come at the cost of privacy.",

  solution:
    "The website markets the agency with local search pages for each community it serves. The family portal authenticates invited family members through Cognito, and a Lambda-backed API retrieves their client's schedule and visit data from the care-management system's API, using credentials held in Secrets Manager. Family-to-client relationships are stored in DynamoDB, so each family sees only the people they are responsible for.",

  contributions: [
    "Designed and built the website, family portal, admin portal, and AWS backend.",
    "Integrated the agency's care-management system through a server-side API, keeping its credentials out of the browser.",
    "Built the security baseline in CDK: a customer-managed KMS key, encrypted storage, CloudTrail with data events, and access-logged API Gateway.",
    "Implemented local SEO with structured data and service-area pages for communities across the region.",
  ],

  infrastructure: [
    {
      service: "Amazon Cognito",
      purpose:
        "Invite-only family accounts (self sign-up disabled) with optional MFA.",
    },
    {
      service: "API Gateway + Lambda",
      purpose:
        "Portal API with API keys, a usage plan, and access logging; a single proxy integration routes 30+ endpoints.",
    },
    {
      service: "Amazon DynamoDB",
      purpose:
        "Clients, responsible parties, family users, invoices, and documents.",
    },
    {
      service: "Amazon S3",
      purpose:
        "Document storage: KMS-encrypted, versioned, TLS-only, public access blocked, seven-year lifecycle.",
    },
    {
      service: "AWS KMS",
      purpose:
        "One customer-managed key for portal data, logs, and the audit trail.",
    },
    {
      service: "AWS CloudTrail",
      purpose:
        "Multi-region trail with log-file validation and data events on the health-information tables.",
    },
    {
      service: "AWS Secrets Manager",
      purpose: "Care-management system API credentials.",
    },
  ],

  stack: [
    {
      layer: "Frontend",
      items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "shadcn/ui"],
    },
    { layer: "Backend", items: ["API Gateway", "Lambda", "DynamoDB", "S3"] },
    {
      layer: "Identity & security",
      items: ["Cognito (Amplify)", "KMS", "CloudTrail", "Secrets Manager"],
    },
    { layer: "Delivery", items: ["AWS CDK", "Vercel"] },
  ],

  security: [
    {
      control: "Audit trail for health-information access",
      implementation:
        "A multi-region CloudTrail trail, encrypted with the portal's KMS key and with log-file validation enabled, records data-plane events on the DynamoDB tables that hold health information.",
      rationale:
        "Answers the question that matters after any incident: who read which records, and when.",
    },
    {
      control: "Encryption with a customer-managed key",
      implementation:
        "Documents, logs, and the audit trail are encrypted with a dedicated KMS key; the bucket enforces TLS and blocks public access.",
      rationale:
        "Keeps control of the key, and of who can use it, with the agency rather than defaults.",
    },
    {
      control: "Invite-only identity",
      implementation:
        "Self sign-up is disabled; staff invite family members, and each family account is linked only to the clients it is responsible for.",
      rationale: "Health information should never be one guessed sign-up away.",
    },
  ],

  decisions: [
    {
      decision:
        "One proxy integration instead of a Lambda permission per route",
      alternatives: [
        "A separate API Gateway method and Lambda permission for each endpoint",
      ],
      rationale:
        "With more than thirty routes, per-method permissions would exceed Lambda's 20 KB resource-policy limit. A catch-all proxy keeps the policy small and routing in code.",
      tradeoff:
        "Routing and per-route authorization move into the Lambda, so they need their own tests.",
    },
    {
      decision: "Read from the care-management system instead of copying it",
      alternatives: ["Nightly export into the portal's own database"],
      rationale:
        "Schedules change often. Reading through the vendor API keeps one source of truth and less health data at rest.",
      tradeoff:
        "The portal depends on the vendor API's availability and rate limits.",
    },
  ],

  lessons: [
    "Regulated data changes the default question from 'can we store this?' to 'do we need to store this at all?'",
    "CloudFormation does not add every policy you need: a CloudTrail trail with a customer-managed key needed an explicit bucket policy that CDK does not generate.",
  ],

  competencies: [
    "cloud-architecture",
    "serverless",
    "authn-authz",
    "data-protection",
    "secrets-management",
    "logging-monitoring",
    "infrastructure-as-code",
    "third-party-integrations",
  ],
} satisfies Project;
