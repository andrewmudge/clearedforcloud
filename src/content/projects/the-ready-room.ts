import type { Project } from "@/lib/types";

export const theReadyRoom = {
  slug: "the-ready-room",
  title: "The Ready Room",
  tagline:
    "A daily fighter aviation newsletter with an automated overnight news desk on AWS.",
  status: "production",
  statusNote:
    "Site live at readyroom.news; the overnight news desk runs on demand while its schedule is finalized",
  visibility: "public",
  featured: false,
  thumbnail: {
    src: "/projects/the-ready-room/thumb.webp",
    alt: "The Ready Room home page.",
    width: 800,
    height: 500,
  },
  order: 4,
  period: { start: "2026-12" },
  role: "Founder · sole architect and developer",

  summary:
    "A website, program tracker, and editorial workspace for a daily fighter aviation newsletter. An AWS Step Functions news desk collects, enriches, triages, and drafts each issue overnight with a large language model, then emails the editors a draft and its research packet for review. The infrastructure spans separate AWS accounts per stage under AWS Organizations, with no long-lived credentials anywhere in the web tier.",

  problem:
    "A quality daily newsletter needs hours of research before anyone writes a word: scanning official releases, defense news, program milestones, and market data, then deciding what matters. For a one-person publication that research load is the bottleneck, and fully automated content would not meet the editorial standard readers expect.",

  solution:
    "I split responsibilities by system. beehiiv owns subscribers and delivery. AWS owns research, drafts, editorial state, and program data. Vercel serves the public site and a signed-in editor. Each night a Step Functions workflow runs one Lambda per step — collect, enrich, triage, gap-fill, brief, images, markets, jobs, draft, publish — and the publish step emails the editors the drafted issue with the full research packet attached. A person reviews and edits every issue before it goes out.",

  contributions: [
    "Designed the system boundaries between beehiiv, AWS, and Vercel, and wrote all application and infrastructure code.",
    "Built the news desk as a Step Functions workflow with a Lambda per step and shared renderers.",
    "Set up separate development and production AWS accounts in an AWS Organizations workload OU, with IAM Identity Center sign-in and a monthly budget alert on each account.",
    "Built the public site, a program tracker with published revision history, and an editor workspace for issues, programs, and stats.",
  ],

  architecture: {
    title: "The Ready Room architecture",
    caption:
      "Public pages read cached RSS and published JSON and make almost no AWS calls. The editor and the overnight news desk do the heavy lifting inside AWS.",
    lanes: [
      {
        id: "users",
        label: "Users",
        tone: "neutral",
        nodes: [
          { id: "readers", label: "Readers", detail: "site + newsletter" },
          { id: "editors", label: "Editors", detail: "signed-in workspace" },
        ],
      },
      {
        id: "web",
        label: "Web tier · Vercel",
        tone: "external",
        nodes: [
          { id: "site", label: "Public site", detail: "articles · programs" },
          {
            id: "editor",
            label: "Editor",
            detail: "issues · programs · stats",
          },
        ],
      },
      {
        id: "desk",
        label: "AWS · news desk",
        tone: "boundary",
        nodes: [
          {
            id: "sched",
            label: "EventBridge Scheduler",
            detail: "overnight run",
          },
          { id: "sfn", label: "Step Functions", detail: "one Lambda per step" },
          { id: "publish", label: "Publish step", detail: "SES draft email" },
        ],
      },
      {
        id: "data",
        label: "AWS · data",
        tone: "boundary",
        nodes: [
          { id: "ddb", label: "DynamoDB", detail: "programs · site · votes" },
          {
            id: "s3",
            label: "S3 + CloudFront",
            detail: "packets · media · JSON",
          },
          { id: "secrets", label: "Secrets Manager", detail: "API keys" },
        ],
      },
      {
        id: "external",
        label: "Third parties",
        tone: "external",
        nodes: [
          { id: "llm", label: "Anthropic API", detail: "triage · drafting" },
          { id: "feeds", label: "Data APIs", detail: "DVIDS · Alpha Vantage" },
          { id: "beehiiv", label: "beehiiv", detail: "subscribers · delivery" },
        ],
      },
    ],
    edges: [
      { from: "readers", to: "site" },
      { from: "editors", to: "editor" },
      { from: "site", to: "beehiiv", label: "RSS, cached" },
      { from: "editor", to: "ddb", label: "OIDC role" },
      { from: "sched", to: "sfn" },
      { from: "sfn", to: "publish" },
      { from: "sfn", to: "llm" },
      { from: "sfn", to: "feeds" },
      { from: "sfn", to: "secrets" },
      { from: "publish", to: "s3", label: "research packet" },
    ],
  },

  infrastructure: [
    {
      service: "AWS Step Functions",
      purpose:
        "Overnight news desk: ten steps, each its own Lambda, runnable by hand for any day.",
    },
    {
      service: "AWS Lambda",
      purpose:
        "Collection, enrichment, triage, briefing, image, market, jobs, drafting, and publishing steps.",
    },
    {
      service: "Amazon DynamoDB",
      purpose:
        "Program drafts and revisions, editorial state, page counters, and reader votes.",
    },
    {
      service: "Amazon S3 + CloudFront",
      purpose:
        "Research packets, issue and program media, and published program data.",
    },
    {
      service: "AWS Secrets Manager",
      purpose:
        "Language-model and data-provider API keys, set by hand per account and never stored in the repo.",
    },
    {
      service: "Amazon SES",
      purpose:
        "Emails the drafted issue and research packet to the editors for review.",
    },
    {
      service: "AWS Organizations + IAM Identity Center",
      purpose:
        "One account per stage in a workload OU; administrators sign in through Identity Center.",
    },
    {
      service: "AWS Budgets",
      purpose: "A monthly budget alert on each account.",
    },
  ],

  stack: [
    {
      layer: "Frontend",
      items: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS"],
    },
    {
      layer: "Workflow & data",
      items: ["Step Functions", "Lambda", "DynamoDB", "S3", "CloudFront"],
    },
    {
      layer: "Integrations",
      items: [
        "Anthropic API",
        "beehiiv",
        "DVIDS API",
        "Alpha Vantage",
        "Amazon SES",
      ],
    },
    {
      layer: "Governance & delivery",
      items: ["AWS Organizations", "IAM Identity Center", "AWS CDK", "Vercel"],
    },
  ],

  security: [
    {
      control: "No access keys between Vercel and AWS",
      implementation:
        "IAM trusts Vercel as an OIDC identity provider; only this Vercel project can assume a role scoped to the specific tables, secret, bucket prefixes, and publish function it needs.",
      rationale: "The web tier holds no long-lived credentials to leak.",
    },
    {
      control: "Account-per-stage isolation",
      implementation:
        "Development and production live in separate AWS accounts under AWS Organizations, reached through IAM Identity Center rather than IAM users.",
      rationale:
        "A development mistake cannot touch production data, and human access is federated and short-lived.",
    },
    {
      control: "Minimal public attack surface",
      implementation:
        "Public pages read a cached RSS feed and published JSON on CloudFront; the only public writes are anonymous counters and votes.",
      rationale:
        "Most traffic never reaches AWS APIs, which limits both risk and cost.",
    },
    {
      control: "Secrets handled out of band",
      implementation:
        "API keys are written to Secrets Manager by hand with input hidden from shell history, and are never committed or placed in environment files.",
      rationale: "Keeps credentials out of source control and CI logs.",
    },
  ],

  decisions: [
    {
      decision: "Let beehiiv own the newsletter",
      alternatives: ["Build subscriber management and delivery on SES"],
      rationale:
        "Deliverability, list compliance, and analytics are solved problems. Owning them would add risk without adding value for readers.",
      tradeoff:
        "Less control over delivery and templates, and a dependency on a third-party platform.",
    },
    {
      decision: "A person approves every issue",
      alternatives: ["Fully automated publishing"],
      rationale:
        "The model does research and first drafts; editorial judgment stays human. The publish step emails a draft and its sources rather than sending to subscribers.",
      tradeoff:
        "A daily human step, in exchange for accuracy and editorial voice.",
    },
    {
      decision: "Step Functions with one Lambda per step",
      alternatives: ["One large Lambda", "A cron job on a server"],
      rationale:
        "Each step can fail and be retried independently, and any day can be re-run by hand with a single command.",
    },
  ],

  links: [
    { label: "readyroom.news", href: "https://readyroom.news", kind: "live" },
  ],

  lessons: [
    "Drawing clear ownership lines between platforms — who owns subscribers, who owns drafts, who serves pages — removed most of the integration complexity before any code was written.",
    "Budget alerts on every account are cheap insurance when a workflow calls paid APIs every night.",
  ],

  media: {
    screenshots: [
      {
        src: "/projects/the-ready-room/home.webp",
        alt: "The Ready Room home page with a newsletter sign-up form and the latest fighter aviation articles.",
        caption:
          "The public site. Subscriptions go to beehiiv; articles come from the editorial workflow.",
        width: 1280,
        height: 800,
      },
      {
        src: "/projects/the-ready-room/program-tracker.webp",
        alt: "The Ready Room program tracker listing fighter programs such as F-35, CCA, and F-47 with prime contractor and budget figures.",
        caption:
          "The program tracker, built from public documents with each figure linked to its source.",
        width: 1280,
        height: 800,
      },
      {
        src: "/projects/the-ready-room/program-page.webp",
        alt: "The F-35 Lightning II program page showing status, customer, prime contractor, and source review dates.",
        caption:
          "A program page with its status summary and last source review date.",
        width: 1280,
        height: 800,
      },
    ],
  },

  competencies: [
    "cloud-architecture",
    "serverless",
    "iam",
    "secrets-management",
    "infrastructure-as-code",
    "multi-account",
    "cost-optimization",
    "third-party-integrations",
    "ai-integration",
  ],
} satisfies Project;
