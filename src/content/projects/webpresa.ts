import type { Project } from "@/lib/types";

export const webpresa = {
  slug: "webpresa",
  title: "Webpresa",
  tagline:
    "Website-as-a-service for local businesses: automated discovery, assessment, and site generation.",
  status: "archived",
  statusNote:
    "Ran in production on separate development and production AWS accounts from August 2026; shut down because it wasn't bringing in enough business",
  visibility: "public",
  featured: true,
  spotlight: true,
  thumbnail: {
    src: "/projects/webpresa/thumb.webp",
    alt: "Webpresa home page.",
    width: 800,
    height: 500,
  },
  order: 1,
  period: { start: "2026-07", end: "2026-09" },
  role: "Founder · sole architect and developer",

  summary:
    "A platform that finds local businesses with weak or missing websites, assesses their current web presence, generates a ready-to-claim website for each, and reaches them with a personalized postcard. Owners claim their site, subscribe through Stripe, and edit it from a customer portal. The pipeline runs on AWS Step Functions, a container-based screenshot Lambda, and DynamoDB, and I ran a formal security review of the whole system before calling it production-ready.",

  problem:
    "Many small local businesses still have no website, or one that fails on a phone. They will not start a web project from scratch, and agencies cannot profitably sell to them one by one. The challenge was to qualify thousands of prospects cheaply, show each owner a finished result before asking for anything, and keep every automated step reviewable by a person.",

  solution:
    "An admin searches Google Places by industry and city and imports the businesses worth pursuing. A Step Functions workflow then crawls each business's existing site, captures screenshots with Playwright, and scores the site with deterministic checks plus one multimodal OpenAI call. Qualified businesses get a generated website preview — held as a draft until a person publishes it — and a postcard with a link and QR code, printed and mailed through Lob. When an owner claims the site, Stripe handles the subscription and Cognito handles their account.",

  contributions: [
    "Designed the domain model, the scan workflow, and the infrastructure, and wrote all application and CDK code.",
    "Built the admin campaign workflow: discovery, bulk scanning, an AI assessment table with include and exclude controls, and bulk postcard approval.",
    "Separated development and production into two AWS accounts, with a synth-time check that refuses to deploy when the CLI profile and target environment disagree.",
    "Added operational monitoring: a CloudWatch dashboard, nine alarms per environment, monthly budget alarms, and sixteen written runbooks.",
    "Ran a pre-production security review and kept a findings register with severity, impact, remediation, and verification for each item.",
  ],

  architecture: {
    title: "Webpresa architecture",
    caption:
      "Vercel hosts the admin, customer, and public preview sites. AWS runs the scan workflow, screenshot capture, postcard rendering, and all storage, in a separate account per environment.",
    lanes: [
      {
        id: "users",
        label: "Users",
        tone: "neutral",
        nodes: [
          { id: "admin", label: "Admin", detail: "campaigns · review" },
          {
            id: "owner",
            label: "Business owner",
            detail: "claims and edits a site",
          },
        ],
      },
      {
        id: "web",
        label: "Web tier · Vercel",
        tone: "external",
        nodes: [
          {
            id: "app",
            label: "Next.js app",
            detail: "admin · portal · previews",
          },
          {
            id: "actions",
            label: "Server code",
            detail: "actions · internal API",
          },
        ],
      },
      {
        id: "workflow",
        label: "AWS · workflow & compute",
        tone: "boundary",
        nodes: [
          { id: "sfn", label: "Step Functions", detail: "scan workflow" },
          {
            id: "shots",
            label: "Screenshots",
            detail: "Lambda container · Playwright",
          },
          {
            id: "dlq",
            label: "Dead-letter queue",
            detail: "SQS · failed captures",
          },
          {
            id: "render",
            label: "Postcard render",
            detail: "Lambda container",
          },
        ],
      },
      {
        id: "data",
        label: "AWS · data & operations",
        tone: "boundary",
        nodes: [
          { id: "ddb", label: "DynamoDB", detail: "per-entity tables" },
          {
            id: "s3",
            label: "S3 + CloudFront",
            detail: "assets · stock images",
          },
          { id: "secrets", label: "Secrets Manager", detail: "provider keys" },
          {
            id: "cw",
            label: "CloudWatch",
            detail: "dashboard · alarms · budget",
          },
        ],
      },
      {
        id: "external",
        label: "Third parties",
        tone: "external",
        nodes: [
          {
            id: "providers",
            label: "Provider APIs",
            detail: "Places · Firecrawl · OpenAI · Lob · Stripe",
          },
        ],
      },
    ],
    edges: [
      { from: "admin", to: "app" },
      { from: "owner", to: "app" },
      { from: "actions", to: "sfn", label: "start scan" },
      { from: "sfn", to: "actions", label: "HttpInvoke" },
      { from: "actions", to: "shots", label: "capture" },
      { from: "shots", to: "dlq" },
      { from: "shots", to: "s3" },
      { from: "render", to: "s3", label: "print PDFs" },
      { from: "actions", to: "ddb" },
      { from: "actions", to: "secrets" },
      { from: "actions", to: "providers", label: "server-side calls only" },
    ],
  },

  infrastructure: [
    {
      service: "AWS Step Functions",
      purpose:
        "Standard workflow whose tasks call the app's internal scan routes directly (HttpInvoke through an EventBridge Connection), with bounded retries.",
    },
    {
      service: "AWS Lambda (container images)",
      purpose:
        "Playwright screenshot capture and postcard rendering, each with its own ECR repository.",
    },
    {
      service: "Amazon SQS",
      purpose:
        "Dead-letter queue for failed screenshot captures, visible in the operations console.",
    },
    {
      service: "Amazon DynamoDB",
      purpose:
        "On-demand tables per entity; point-in-time recovery and deletion protection in production.",
    },
    {
      service: "Amazon S3 + CloudFront",
      purpose:
        "Private asset bucket, and a private stock-image bucket served through CloudFront with Origin Access Control.",
    },
    {
      service: "AWS Secrets Manager",
      purpose:
        "Keys for every third-party provider, read only from server-side code.",
    },
    {
      service: "Amazon CloudWatch + AWS Budgets",
      purpose:
        "Operations dashboard, nine alarms, and a monthly spend alarm per account.",
    },
    {
      service: "Amazon Cognito",
      purpose: "Customer accounts for business owners who claim a site.",
    },
    {
      service: "AWS CDK",
      purpose:
        "Eight application stacks per environment, deployed to separate dev and prod accounts.",
    },
  ],

  stack: [
    {
      layer: "Frontend",
      items: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS"],
    },
    {
      layer: "Workflow & compute",
      items: [
        "Step Functions",
        "Lambda (container images)",
        "Playwright",
        "SQS",
      ],
    },
    { layer: "Data", items: ["DynamoDB", "S3", "CloudFront"] },
    {
      layer: "Integrations",
      items: [
        "Google Places API",
        "Firecrawl",
        "OpenAI API",
        "Lob",
        "Stripe",
        "Amazon SES",
      ],
    },
    { layer: "Delivery & quality", items: ["AWS CDK", "Vercel", "Vitest"] },
  ],

  security: [
    {
      control: "Severity-rated security findings register",
      implementation:
        "A pre-production review produced 18 findings — 1 high, 8 medium, 5 low, 4 informational. As recorded in the register: 12 resolved, 2 formally risk-accepted, 1 in progress, 3 open with a stated reason.",
      rationale:
        "Treating my own system the way a security team would: honest severity, written impact, and a verification method for every fix.",
    },
    {
      control: "Stored XSS fixed at the upload boundary",
      implementation:
        "Uploads are decoded with sharp and checked against a JPEG, PNG, and WebP allowlist with a size cap; SVG is rejected, the stored content type comes from the decoded file, and assets are served with nosniff.",
      rationale:
        "The highest-severity finding: a crafted SVG could have been served same-origin and cached for a year.",
    },
    {
      control: "SSRF guard on every outbound fetch",
      implementation:
        "URLs from crawled sites are validated before any server-side request, and redirects in the Playwright capture are re-validated hop by hop.",
      rationale:
        "The pipeline fetches URLs that come from the open internet, which makes server-side request forgery a real risk.",
    },
    {
      control: "Environment and account guardrails",
      implementation:
        "CDK fails at synth time if the AWS account does not match the target environment, and the app checks at runtime that a deployment is bound to its own environment's resources.",
      rationale:
        "Prevents the quiet, expensive mistake of a development deploy writing to production data.",
    },
    {
      control: "Least-privilege web-tier access",
      implementation:
        "CDK-managed IAM policies scope the web tier to specific tables, buckets, secrets, the screenshot Lambda, and the state machine.",
      rationale:
        "Limits what leaked web-tier credentials could reach. Later projects replaced these long-lived keys with OIDC federation.",
    },
  ],

  integrations: [
    {
      name: "Google Places API",
      purpose:
        "Admin-triggered business search and selective import; no Places photos are stored, per Google's terms.",
    },
    {
      name: "Firecrawl",
      purpose:
        "Structured extraction of a business's existing site content, behind the SSRF guard.",
    },
    {
      name: "OpenAI API",
      purpose:
        "Multimodal website assessment and draft website generation; drafts publish only after human review.",
    },
    {
      name: "Lob",
      purpose:
        "Postcard printing and mailing, with delivery webhooks stored as durable events and a bulk-submission cost cap.",
    },
    {
      name: "Stripe",
      purpose:
        "Website subscriptions, with a durable record of webhook failures for recovery.",
    },
  ],

  decisions: [
    {
      decision:
        "Keep a person in the loop for every AI output that reaches a customer",
      alternatives: [
        "Auto-publish generated sites",
        "Auto-mail postcards for every qualified business",
      ],
      rationale:
        "Generated previews stay in draft until published, and postcards need approval before submission to Lob. Mail costs real money and a bad site reflects on the owner.",
      tradeoff:
        "Slower throughput per campaign, in exchange for quality control and cost control.",
    },
    {
      decision: "Respect provider terms even where it limits the product",
      alternatives: [
        "Download Google Places photos for businesses without a website",
      ],
      rationale:
        "Considered and rejected: Google's Places API policy prohibits storing that content. Sites without photos fall back to a curated stock-image library served through CloudFront.",
      tradeoff:
        "Less personalized visuals for businesses with no existing website.",
    },
    {
      decision: "Separate AWS accounts for development and production",
      alternatives: ["One account with name-prefixed resources"],
      rationale:
        "An account is the strongest isolation boundary AWS offers. Separate accounts contain the blast radius of mistakes and keep production data out of reach of development credentials.",
      tradeoff:
        "More setup — duplicate secrets, budgets, and deployment steps — plus a guardrail to keep profiles and environments matched.",
    },
    {
      decision: "Step Functions for the scan pipeline",
      alternatives: ["One long-running Lambda", "A queue of chained functions"],
      rationale:
        "Each scan has several slow, failure-prone steps. A Standard workflow gives per-step retries, a visible execution history, and clean failure states that the operations console can surface and rerun. Tasks call the app's internal routes directly with HttpInvoke, authenticated through an EventBridge Connection, so there is no Lambda glue code to maintain.",
      tradeoff:
        "Business logic stays in the web app, so scan steps depend on the app being deployed and reachable.",
    },
  ],

  outcomes: [
    {
      label: "Production in two accounts",
      detail:
        "All application stacks deployed to separate development and production AWS accounts, with budgets confirmed live.",
      source: "Architecture record, August 2026",
    },
    {
      label: "Documented security posture",
      detail:
        "18 findings with severity, impact, remediation, and verification; open items stay listed with a reason.",
      source: "Security findings register",
    },
    {
      label: "Operable by design",
      detail:
        "An operations center, dead-letter visibility, and sixteen runbooks covering known failure modes.",
      source: "Operations documentation",
    },
  ],

  links: [
    {
      label: "Source on GitHub",
      href: "https://github.com/andrewmudge/webpresa",
      kind: "source",
    },
  ],

  lessons: [
    "Long-lived IAM user keys were the weakest part of this design. I documented and scoped them carefully here, then moved to OIDC federation on the next project.",
    "A findings register changes behavior: once open items are written down with a severity, they get fixed or consciously accepted instead of forgotten.",
    "Third-party terms of service are architecture constraints. Reading Google's Places policy early saved rebuilding the photo pipeline later.",
  ],

  media: {
    screenshots: [
      {
        src: "/projects/webpresa/home.webp",
        alt: "Webpresa home page: “A professional website. Without the work.” with Enter My Code and Build My Website buttons.",
        caption:
          "The marketing site, captured from a local build after the service was shut down.",
        width: 1280,
        height: 800,
      },
      {
        src: "/projects/webpresa/how-it-works.webp",
        alt: "Webpresa’s three-step process: a preview is built first, the owner receives a postcard or email, then views and edits the site.",
        caption:
          "The customer journey the automated pipeline was built to support.",
        width: 1280,
        height: 639,
      },
    ],
  },

  competencies: [
    "cloud-architecture",
    "serverless",
    "iam",
    "api-security",
    "secrets-management",
    "logging-monitoring",
    "infrastructure-as-code",
    "multi-account",
    "cost-optimization",
    "third-party-integrations",
    "ai-integration",
    "security-review",
  ],
} satisfies Project;
