import type { Project } from "@/lib/types";

export const agSaas = {
  slug: "ag-saas",
  title: "AgLedger — Orchard Budgeting & Forecasting",
  tagline:
    "A subscription web app that replaces spreadsheet budgeting for almond growers.",
  status: "archived",
  statusNote: "Personal SaaS prototype; no longer operating",
  visibility: "public",
  featured: false,
  thumbnail: {
    src: "/projects/ag-saas/thumb.webp",
    alt: "AgLedger landing page.",
    width: 800,
    height: 500,
  },
  order: 6,
  period: { start: "2026-01", end: "2026-02" },
  role: "Founder · sole designer and developer",

  summary:
    "A desktop-first SaaS application for almond growers to budget and forecast at the level of each orchard block: cost per acre by category, yield and price projections, and scenarios such as drought or price swings. I built the product experience and a subscription access-control design on AWS, then stopped operating it.",

  problem:
    "Growers plan a season's costs and returns in spreadsheets that are hard to share, easy to break, and slow to rework when water costs, prices, or yields change. They needed block-level numbers and quick what-if answers, without becoming spreadsheet engineers.",

  solution:
    "A web application with a dashboard of the key economics — cost, revenue, and margin per acre, total margin, and breakeven price — plus budget inputs by category and a scenario builder with sliders for price, yield, and cost changes. Calculations are pure functions that recalculate instantly. Accounts use Cognito, and a trial-and-subscription model gates access, with manual approval for new sign-ups.",

  contributions: [
    "Designed the product, the data model, and the calculation engine for block-level budgeting and scenarios.",
    "Built the marketing site and the authenticated application: dashboard, orchard blocks, budgets, forecasts, and scenarios.",
    "Defined multi-environment AWS infrastructure in CDK and deployed the Cognito authentication stack.",
    "Designed subscription access control: pending approval, active trial, and suspended states, backed by DynamoDB and a Stripe webhook handler.",
  ],

  infrastructure: [
    {
      service: "Amazon Cognito",
      purpose:
        "Email sign-in with verification, strong password policy, optional TOTP MFA, and compromised-credential detection.",
    },
    {
      service: "Amazon DynamoDB",
      purpose: "User profiles with approval, trial, and subscription status.",
    },
    {
      service: "AWS Lambda",
      purpose: "Stripe webhook handling for subscription changes.",
    },
    {
      service: "AWS CDK",
      purpose:
        "Typed per-environment configuration for dev and prod, with a consistent tagging strategy.",
    },
  ],

  stack: [
    {
      layer: "Frontend",
      items: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS",
        "Recharts",
      ],
    },
    { layer: "Backend", items: ["Cognito", "DynamoDB", "Lambda"] },
    { layer: "Integrations", items: ["Stripe"] },
    { layer: "Delivery", items: ["AWS CDK"] },
  ],

  security: [
    {
      control: "Hardened sign-in",
      implementation:
        "Cognito with email verification, password policy, optional TOTP MFA, device tracking, and advanced security mode for compromised-credential detection.",
      rationale: "Financial planning data deserves more than a password.",
    },
    {
      control: "Gated access",
      implementation:
        "New accounts wait for approval, and suspended or expired accounts are routed away from the application.",
      rationale:
        "Controls who reaches farm financial data during an early, invitation-led rollout.",
    },
  ],

  decisions: [
    {
      decision: "Calculations as pure, client-side functions",
      alternatives: ["Server-side calculation API"],
      rationale:
        "Scenario sliders need instant feedback, and pure functions are simple to test and reason about.",
      tradeoff:
        "Business logic ships to the browser, which is acceptable for a grower's own data.",
    },
    {
      decision: "Desktop-first design",
      alternatives: ["Mobile-first"],
      rationale:
        "Budgeting is dense, table-heavy work done at a desk; the layout favors large screens and stays usable on tablets.",
    },
  ],

  lessons: [
    "Validating demand matters as much as building: the product worked, but I chose to stop operating it rather than keep running a service without a clear path to customers.",
  ],

  media: {
    screenshots: [
      {
        src: "/projects/ag-saas/home.webp",
        alt: "AgLedger landing page: “Transform Your Farm’s Financial Intelligence” with a Start Free Trial button.",
        caption: "The public landing page, captured from a local build.",
        width: 1280,
        height: 800,
      },
    ],
  },

  competencies: [
    "cloud-architecture",
    "authn-authz",
    "infrastructure-as-code",
    "third-party-integrations",
  ],
} satisfies Project;
