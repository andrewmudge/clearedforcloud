import type { Project } from "@/lib/types";

export const palafoxCleaning = {
  slug: "palafox-cleaning",
  title: "Palafox Cleaning Company",
  tagline:
    "Booking, payments, HR, and customer platform for a home-cleaning business, on AWS serverless.",
  status: "production",
  statusNote: "Open to the public since November 2026",
  visibility: "public",
  featured: true,
  thumbnail: {
    src: "/projects/palafox-cleaning/thumb.webp",
    alt: "Palafox Cleaning Company home page.",
    width: 800,
    height: 500,
  },
  order: 2,
  period: { start: "2026-10" },
  role: "Founder · sole architect and developer",

  summary:
    "A complete operating platform for a residential cleaning company I founded: instant quotes, online booking with a card saved on file, customer accounts, an employee portal, an owner's command center, recruiting and electronic HR onboarding, and an AI phone receptionist. The website runs on Vercel; every read and write goes through Lambda functions in AWS, reached with short-lived, federated credentials instead of stored keys.",

  problem:
    "A small service business loses customers when booking means a phone call, a callback, and a quote by text. Off-the-shelf field-service software solved scheduling but not the rules that mattered here: never double-book a cleaner, never charge a card until the job is done, enforce a fair 24-hour cancellation policy, and keep employee tax and banking data properly protected. It also had to run at a cost that makes sense for a business with one or two crews.",

  solution:
    "I built the platform around a single booking engine that every channel shares — the website, the staff tools, and the phone receptionist all quote, hold, and book through the same API. Bookings claim 15-minute time blocks in one DynamoDB transaction, so two customers can never take the same slot. Stripe saves the card at booking and charges it 24 hours after the job is marked complete, with idempotency keys and an append-only payment ledger. Customers, employees, and staff sign in through three separate Cognito user pools, and HR data is sealed with a dedicated KMS key that only one Lambda can use.",

  contributions: [
    "Designed the architecture, data model, and security model, and wrote all application and infrastructure code.",
    "Built the instant-pricing and booking funnel, the customer portal with recurring plans, the employee portal, and the owner's admin portal.",
    "Defined two environments (dev and prod) in AWS CDK, with production differing only in configuration, never in code.",
    "Built recruiting and electronic onboarding (offer letters, W-4, I-9, direct deposit) with sealed storage and an audited reveal path.",
    "Integrated Stripe, Amazon SES, and a Vapi voice assistant whose tools call the same booking engine as the website.",
    "Wrote 686 automated tests across 66 files, including booking-flow tests that run against a local DynamoDB.",
  ],

  architecture: {
    title: "Palafox platform architecture",
    caption:
      "The website never touches the database. Vercel functions call API Gateway with SigV4 signatures from short-lived, OIDC-federated credentials; Lambda functions own all data access.",
    lanes: [
      {
        id: "users",
        label: "Users",
        tone: "neutral",
        nodes: [
          { id: "customers", label: "Customers", detail: "browser · phone" },
          {
            id: "staff",
            label: "Staff",
            detail: "owner · managers · cleaners",
          },
        ],
      },
      {
        id: "web",
        label: "Web tier · Vercel",
        tone: "external",
        nodes: [
          { id: "site", label: "Next.js site & portals", detail: "App Router" },
          { id: "proxy", label: "API proxy routes", detail: "no data access" },
        ],
      },
      {
        id: "edge",
        label: "AWS · edge & identity",
        tone: "boundary",
        nodes: [
          {
            id: "cognito",
            label: "Cognito",
            detail: "3 user pools · passkeys",
          },
          {
            id: "apigw",
            label: "API Gateway",
            detail: "IAM + JWT auth · throttling",
          },
        ],
      },
      {
        id: "compute",
        label: "AWS · compute",
        tone: "boundary",
        nodes: [
          { id: "booking", label: "Booking API", detail: "Lambda" },
          { id: "hr", label: "HR API", detail: "Lambda · isolated role" },
          {
            id: "jobs",
            label: "Scheduled jobs",
            detail: "Lambda · charges, sweeps",
          },
        ],
      },
      {
        id: "data",
        label: "AWS · data & security",
        tone: "boundary",
        nodes: [
          { id: "ddb", label: "DynamoDB", detail: "single table" },
          { id: "kms", label: "KMS", detail: "HR field sealing" },
          { id: "s3", label: "S3", detail: "HR documents" },
          { id: "ses", label: "SES", detail: "transactional email" },
          { id: "alarms", label: "CloudWatch → SNS", detail: "7 alarms" },
        ],
      },
      {
        id: "external",
        label: "Third parties",
        tone: "external",
        nodes: [
          { id: "stripe", label: "Stripe", detail: "card on file" },
          { id: "voice", label: "Vapi + Twilio", detail: "AI receptionist" },
        ],
      },
    ],
    edges: [
      { from: "customers", to: "site", label: "HTTPS" },
      { from: "staff", to: "site" },
      { from: "site", to: "cognito", label: "sign-in" },
      { from: "proxy", to: "apigw", label: "SigV4 (OIDC)" },
      { from: "apigw", to: "booking" },
      { from: "apigw", to: "hr" },
      { from: "booking", to: "ddb", label: "transactions" },
      { from: "hr", to: "kms", label: "seal / reveal" },
      { from: "hr", to: "s3" },
      { from: "booking", to: "ses" },
      { from: "jobs", to: "ddb" },
      { from: "booking", to: "stripe", label: "SetupIntent" },
      { from: "jobs", to: "stripe", label: "charge after job" },
      { from: "voice", to: "apigw", label: "tool calls · shared secret" },
    ],
  },

  infrastructure: [
    {
      service: "API Gateway",
      purpose:
        "Single entry point; IAM authorization for the website, JWT authorizers for portals, stage throttling.",
    },
    {
      service: "AWS Lambda",
      purpose:
        "Booking API, an isolated HR API, and scheduled jobs for charges, reminders, and cleanup sweeps.",
    },
    {
      service: "Amazon DynamoDB",
      purpose:
        "One on-demand table with a GSI; transactional time-block claims prevent double-booking.",
    },
    {
      service: "Amazon Cognito",
      purpose:
        "Separate pools for staff, employees, and customers; groups for roles; passkey sign-in.",
    },
    {
      service: "AWS KMS",
      purpose:
        "A dedicated key seals SSNs, tax elections, I-9, and bank details at the field level.",
    },
    {
      service: "Amazon S3",
      purpose: "HR document storage, reachable only from the HR Lambda's role.",
    },
    {
      service: "Amazon GuardDuty",
      purpose:
        "Malware Protection for S3 scans every HR upload and résumé before it can be read.",
    },
    {
      service: "AWS Secrets Manager",
      purpose:
        "Stripe, voice, and signing secrets, loaded by Lambda at runtime.",
    },
    {
      service: "Amazon SES",
      purpose:
        "Confirmations, reminders, receipts, and staff notifications from a verified domain.",
    },
    {
      service: "CloudWatch + SNS",
      purpose:
        "Seven production alarms (API errors and throttles, table throttles, payment misconfiguration) routed to email.",
    },
    {
      service: "AWS CDK",
      purpose:
        "Shared, dev, and prod stacks; production differs from dev only in configuration.",
    },
  ],

  stack: [
    {
      layer: "Frontend",
      items: [
        "Next.js 16 (App Router)",
        "React 19",
        "TypeScript",
        "Tailwind CSS",
      ],
    },
    {
      layer: "Backend",
      items: ["AWS Lambda (Node.js)", "API Gateway", "DynamoDB", "Zod schemas"],
    },
    {
      layer: "Identity & security",
      items: [
        "Cognito",
        "KMS",
        "GuardDuty",
        "Secrets Manager",
        "Vercel OIDC federation",
      ],
    },
    {
      layer: "Integrations",
      items: ["Stripe", "Amazon SES", "Vapi", "Twilio"],
    },
    {
      layer: "Delivery & quality",
      items: ["AWS CDK", "Vercel", "Vitest", "DynamoDB Local"],
    },
  ],

  security: [
    {
      control: "No long-lived AWS keys in the web tier",
      implementation:
        "Vercel issues an OIDC token per invocation. The IAM role's trust policy matches the token's audience and subject — this team, this project, this environment only — and grants one-hour sessions with a single permission: invoke the API.",
      rationale:
        "Removes the most common cloud breach path — leaked static access keys — and limits the web tier to the one action it needs.",
    },
    {
      control: "Append-only records enforced by IAM",
      implementation:
        "An explicit IAM deny on every Lambda role blocks UpdateItem, DeleteItem, and BatchWriteItem on signature, HR audit, agreement-acceptance, and payment-ledger keys, using the dynamodb:LeadingKeys condition.",
      rationale:
        "Immutability does not depend on application code being correct; even a compromised function cannot rewrite the ledger or the audit trail.",
    },
    {
      control: "Malware scanning before any read",
      implementation:
        "GuardDuty Malware Protection for S3 scans and tags HR uploads and résumés. A bucket policy denies every principal except the scanner from reading an upload until it is tagged clean.",
      rationale:
        "Files from applicants and employees are untrusted input; the deny-until-clean policy fails closed.",
    },
    {
      control: "Role-separated identity",
      implementation:
        "Three Cognito user pools (staff, employees, customers) with groups for owner, manager, HR, lead cleaner, and cleaner. Every handler re-checks ownership server-side.",
      rationale:
        "A compromised customer account cannot reach staff functions, and hiding a button is never the only control.",
    },
    {
      control: "Field-level sealing of HR data",
      implementation:
        "SSNs, tax elections, I-9 data, and bank details are sealed with a dedicated KMS key. Only the HR Lambda's role can use that key or the HR document buckets.",
      rationale:
        "Least privilege at the workload level: a bug in the booking API cannot read employee financial data.",
    },
    {
      control: "Audited, time-limited reveal",
      implementation:
        "Sensitive fields return to the browser only through an audited route that requires HR rights and a sign-in within the last 10 minutes. The HR audit log is hash-chained.",
      rationale:
        "Makes access to the most sensitive data deliberate, attributable, and tamper-evident.",
    },
    {
      control: "Server-authoritative pricing",
      implementation:
        "Pricing configuration never reaches the browser; request schemas are strict and every quote is re-priced server-side before checkout.",
      rationale:
        "A modified request cannot change a price, and wages and margins stay private.",
    },
    {
      control: "Abuse controls without WAF cost",
      implementation:
        "API Gateway stage throttling, signed form tokens, honeypots, and rate limits keyed on an HMAC of the client IP (the IP itself is never stored).",
      rationale:
        "Proportionate protection for a small business, without a fixed monthly WAF bill.",
    },
  ],

  integrations: [
    {
      name: "Stripe",
      purpose:
        "SetupIntents at booking, off-session charges after completion, refunds, disputes, and signed webhooks.",
    },
    {
      name: "Vapi + Twilio",
      purpose:
        "AI phone receptionist that quotes from the real pricing engine and transfers callers to the team to book.",
    },
    {
      name: "Amazon SES",
      purpose:
        "Transactional email for customers and staff, plus inbound reply handling.",
    },
  ],

  dataFlow: [
    "A customer requests a price; the booking API quotes from server-side pricing configuration and records the lead.",
    "The customer picks a window; the API claims the matching 15-minute blocks in one DynamoDB transaction, creating a temporary hold.",
    "At checkout Stripe saves the card (SetupIntent) and a signed webhook confirms the booking; SES sends the confirmation.",
    "When the crew marks the job complete, a scheduled Lambda charges the saved card 24 hours later with a deterministic idempotency key and records it in an append-only ledger.",
  ],

  decisions: [
    {
      decision:
        "Build scheduling and payments instead of buying field-service software",
      alternatives: ["Jobber", "Other field-service SaaS"],
      rationale:
        "Jobber was evaluated and ruled out: its API had no open-time-slot lookup and could not capture or charge cards, which were the two capabilities the business depended on.",
      tradeoff:
        "More code to own and test, in exchange for exact control over booking and payment rules.",
    },
    {
      decision: "DynamoDB on demand instead of a relational database",
      alternatives: ["Amazon RDS", "Hosted Postgres"],
      rationale:
        "RDS would have required a VPC and likely a NAT gateway — fixed monthly cost for a small workload. A single DynamoDB table costs a few dollars a month, and transactions cover the one invariant that matters: no double-booking.",
      tradeoff:
        "Access patterns must be designed up front, and ad-hoc reporting is harder than with SQL.",
    },
    {
      decision:
        "Keep the site on Vercel, but route all data access through AWS Lambda",
      alternatives: [
        "Website queries the database directly",
        "Move hosting to AWS",
      ],
      rationale:
        "Vercel gives fast previews and deploys; putting every read and write behind API Gateway keeps one enforcement point for authorization and keeps database credentials out of the web tier entirely.",
      tradeoff:
        "An extra network hop on each request, and two platforms to operate.",
    },
    {
      decision: "Charge after the job, not at booking",
      alternatives: ["Full prepayment at booking"],
      rationale:
        "The platform launched in development with prepayment, then moved to saving the card at booking and charging 24 hours after completion — closer to how customers expect a service business to bill, and simpler when a job changes.",
      tradeoff:
        "Exposure to declined cards after the work is done, handled with retries, a signed pay link, and owner review.",
    },
    {
      decision: "Have the AI receptionist hand booking to a person",
      alternatives: [
        "Fully automated phone booking with an emailed checkout link",
      ],
      rationale:
        "The automated path was built and tested, but callers could not reliably give an email address by voice. The receptionist now quotes from the real pricing engine and transfers callers who want to book.",
      tradeoff:
        "Less automation, in exchange for a dependable customer experience.",
    },
  ],

  outcomes: [
    {
      label: "In production",
      detail:
        "Public online booking with card-on-file payments, customer accounts, careers, and staff tools.",
      source: "Live at palafoxcleaning.com; deployment log, November 2026",
    },
    {
      label: "One engine, every channel",
      detail:
        "Website, staff booking, and the phone receptionist all quote and book through the same API.",
      source: "Architecture and receptionist runbook",
    },
    {
      label: "Small fixed cost",
      detail:
        "On-demand DynamoDB, no VPC or NAT gateway, and no WAF subscription.",
      source: "Architecture decisions log",
    },
  ],

  links: [
    {
      label: "palafoxcleaning.com",
      href: "https://www.palafoxcleaning.com",
      kind: "live",
    },
  ],

  lessons: [
    "Customer behavior beats elegant automation: the fully automated phone booking path worked technically and failed practically, because voice is a poor channel for email addresses.",
    "Short-lived federated credentials are worth the setup. After running an earlier project on long-lived IAM user keys, I built this one on OIDC federation from the start.",
    "Putting authorization on the server, in one place, made every new portal cheaper to secure — each new handler inherits the same ownership checks.",
  ],

  media: {
    screenshots: [
      {
        src: "/projects/palafox-cleaning/home.webp",
        alt: "Palafox Cleaning Company home page with the headline “We Don’t Judge. We Just Clean.” and a Get Price & Book Online button.",
        caption: "The public site, served from Vercel.",
        width: 1280,
        height: 800,
      },
      {
        src: "/projects/palafox-cleaning/instant-price.webp",
        alt: "Step 1 of 7 of the Palafox instant price flow, asking for square footage, bedrooms, and bathrooms.",
        caption:
          "Instant pricing. The browser collects home details; the price itself is calculated server-side.",
        width: 1280,
        height: 800,
      },
    ],
    videos: [
      {
        title: "Instant price quote on a phone",
        caption:
          "Recorded on the live site: a visitor enters home details and cleaning options and gets a price in under a minute (steps 1–3 of the 7-step booking flow). No sound.",
        src: "/projects/palafox-cleaning/booking-demo.mp4",
        poster: "/projects/palafox-cleaning/booking-demo-poster.webp",
        width: 588,
        height: 1192,
        durationLabel: "0:42",
      },
    ],
  },

  competencies: [
    "cloud-architecture",
    "serverless",
    "iam",
    "authn-authz",
    "api-security",
    "data-protection",
    "secrets-management",
    "logging-monitoring",
    "infrastructure-as-code",
    "cost-optimization",
    "third-party-integrations",
    "ai-integration",
  ],
} satisfies Project;
