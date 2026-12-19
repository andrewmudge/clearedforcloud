import type { Project } from "@/lib/types";

export const fitreppro = {
  slug: "fitreppro",
  title: "FitRepPro",
  tagline:
    "A privacy-first fitness report tool for Marine Corps officers, redesigned so sensitive records never leave the browser.",
  status: "prototype",
  statusNote:
    "Zero-knowledge redesign built on a development branch, January 2026",
  visibility: "public",
  featured: true,
  thumbnail: {
    src: "/projects/fitreppro/thumb.webp",
    alt: "FitRepPro landing page.",
    width: 800,
    height: 500,
  },
  order: 3,
  period: { start: "2025-10", end: "2026-02" },
  role: "Founder · sole architect and developer",

  summary:
    "A tool that helps Marine Corps reporting seniors draft fitness reports (FITREPs), import their reporting history, and see how proposed markings affect a Marine's relative standing. I first built it as a cloud application designed for AWS GovCloud, then redesigned it as a zero-knowledge application: PDF parsing, scoring, AI-assisted writing, and storage all run in the browser, and the server only handles sign-in and licensing.",

  problem:
    "Fitness reports drive promotion and command selection, and writing them well is time-consuming. Reporting seniors want help with consistency and wording, but the reports are personnel records containing Controlled Unclassified Information (CUI). Any tool that uploads them to a server inherits the obligation to protect that data — and every officer's reasonable question is: who else can see this?",

  solution:
    "Version one put the processing in AWS: API Gateway and Lambda behind Cognito, Textract for PDF extraction, Bedrock for writing assistance, and DynamoDB and S3 encrypted with a customer-managed KMS key, with stacks designed to switch to GovCloud with one setting. Version two removed the content from the server entirely. pdf.js parses reports in the browser, the scoring model runs locally, a WebLLM model provides writing assistance on the user's GPU, reports live in IndexedDB, and an AES-256-GCM encrypted vault file moves data between machines. Cognito remains only for accounts and licensing, which contain no report content.",

  contributions: [
    "Designed both architectures and wrote all application and infrastructure code.",
    "Built the version-one AWS backend in CDK: Cognito, 18 Lambda handlers, Textract, Bedrock, and KMS-encrypted DynamoDB and S3.",
    "Implemented a deterministic scoring model for relative value and trait distribution, ported unchanged from Lambda to the browser.",
    "Built the client-side replacements: pdf.js parsing, local AI with WebLLM, an IndexedDB storage layer, and an encrypted vault format.",
    "Added CUI-safe error handling and a production console filter that redacts names, dates, and identifiers.",
  ],

  architecture: {
    title: "FitRepPro zero-knowledge architecture (version two)",
    caption:
      "Report content stays inside the browser. The only network traffic is sign-in and licensing with Cognito, plus a one-time download of the local AI model.",
    lanes: [
      {
        id: "user",
        label: "User",
        tone: "neutral",
        nodes: [
          { id: "officer", label: "Reporting senior", detail: "own device" },
        ],
      },
      {
        id: "browser",
        label: "Browser · trust boundary",
        tone: "boundary",
        nodes: [
          { id: "ui", label: "Next.js app", detail: "static export" },
          { id: "pdf", label: "pdf.js", detail: "parse reports locally" },
          {
            id: "score",
            label: "Scoring model",
            detail: "deterministic, local",
          },
          { id: "llm", label: "WebLLM", detail: "writing help on WebGPU" },
        ],
      },
      {
        id: "storage",
        label: "Device storage",
        tone: "boundary",
        nodes: [
          { id: "idb", label: "IndexedDB", detail: "reports & history" },
          { id: "vault", label: "Encrypted vault file", detail: "AES-256-GCM" },
        ],
      },
      {
        id: "cloud",
        label: "AWS · identity only",
        tone: "external",
        nodes: [
          { id: "cognito", label: "Cognito", detail: "accounts & licensing" },
        ],
      },
    ],
    edges: [
      { from: "officer", to: "ui" },
      { from: "ui", to: "pdf" },
      { from: "pdf", to: "idb", label: "extracted fields" },
      { from: "score", to: "idb" },
      { from: "llm", to: "idb", label: "draft text" },
      { from: "idb", to: "vault", label: "export / import" },
      { from: "ui", to: "cognito", label: "sign-in only" },
    ],
  },

  infrastructure: [
    {
      service: "Amazon Cognito",
      purpose:
        "Accounts and licensing in both versions; MFA available with TOTP.",
    },
    {
      service: "API Gateway + Lambda (v1)",
      purpose:
        "Report CRUD, presigned uploads, scoring, PDF generation, and profile import behind a Cognito authorizer.",
    },
    {
      service: "Amazon Textract (v1)",
      purpose: "Text extraction from uploaded report PDFs.",
    },
    {
      service: "Amazon Bedrock (v1)",
      purpose: "Writing assistance with an Amazon Titan text model.",
    },
    {
      service: "DynamoDB + S3 with AWS KMS (v1)",
      purpose:
        "Customer-managed key with rotation, point-in-time recovery, and user-scoped keys (USER# / REPORT#).",
    },
    {
      service: "AWS CDK (v1)",
      purpose:
        "Auth, data, API, network, and ML stacks, with a single toggle to target the us-gov-west-1 GovCloud region.",
    },
  ],

  stack: [
    {
      layer: "Frontend",
      items: ["Next.js (static export)", "React", "TypeScript", "Tailwind CSS"],
    },
    {
      layer: "In-browser processing (v2)",
      items: [
        "pdf.js",
        "WebLLM (WebGPU)",
        "pdf-lib",
        "IndexedDB",
        "Web Crypto API",
      ],
    },
    {
      layer: "Cloud backend (v1)",
      items: [
        "API Gateway",
        "Lambda",
        "Textract",
        "Bedrock",
        "DynamoDB",
        "S3",
        "KMS",
      ],
    },
    { layer: "Identity & delivery", items: ["Cognito", "AWS CDK"] },
  ],

  security: [
    {
      control: "Data minimization by architecture",
      implementation:
        "Report content is parsed, scored, drafted, and stored on the user's device. No API accepts report content in version two.",
      rationale:
        "The safest way to protect CUI on a server is to never put it there; it also shrinks the compliance scope to identity and licensing.",
    },
    {
      control: "Encrypted portability",
      implementation:
        "Vault files use AES-256-GCM with a key derived from the user's passphrase through PBKDF2, all with the browser's native Web Crypto API. The passphrase is never stored.",
      rationale:
        "Lets users move work between machines without a sync server that would hold their data.",
    },
    {
      control: "Leak-resistant errors and logs",
      implementation:
        "A CUI-safe error boundary shows a generic message with a reference ID, and a production console filter blocks debug logging and redacts names, dates, and identifiers from warnings and errors.",
      rationale:
        "Error messages and logs are a common, overlooked path for sensitive data to escape.",
    },
    {
      control: "Separation of identity and content",
      implementation:
        "Cognito handles accounts and licensing only; tokens carry no report content.",
      rationale:
        "Keeps the single cloud dependency outside the sensitive-data boundary.",
    },
    {
      control: "Encryption with customer-managed keys (v1)",
      implementation:
        "DynamoDB and S3 encrypted with a customer-managed KMS key with automatic rotation; data keyed by user to support per-user access patterns.",
      rationale:
        "The baseline expected for CUI in the cloud, before the redesign removed the need for it.",
    },
  ],

  dataFlow: [
    "The user opens a report PDF; pdf.js extracts the text in the browser and the parser maps it to report fields.",
    "The scoring model computes relative value and trait distribution locally and saves results to IndexedDB.",
    "Writing assistance runs through a model cached in the browser and executed on the device's GPU.",
    "To change machines, the user exports an encrypted vault file and imports it with the same passphrase.",
  ],

  decisions: [
    {
      decision:
        "Move from a cloud backend to a zero-knowledge browser architecture",
      alternatives: [
        "Keep the AWS backend and deploy it in GovCloud",
        "Keep the backend with client-side encryption of uploads",
      ],
      rationale:
        "GovCloud would meet the hosting requirement but keep the service responsible for CUI at rest and in processing, along with the cost and access overhead of a GovCloud account. Moving processing to the device removed the sensitive data from the system altogether.",
      tradeoff:
        "No automatic sync or collaboration, a large one-time model download, and dependence on WebGPU-capable browsers for AI features.",
    },
    {
      decision: "Run the language model locally with WebLLM",
      alternatives: ["Amazon Bedrock", "A hosted model API"],
      rationale:
        "Any hosted model means sending report text to a third party. A local model keeps the zero-knowledge promise intact.",
      tradeoff: "Smaller models and slower generation on low-end hardware.",
    },
    {
      decision: "PBKDF2 through Web Crypto instead of Argon2",
      alternatives: ["Argon2 via WebAssembly"],
      rationale:
        "Native browser support with no extra dependency, and NIST SP 800-132 guidance.",
      tradeoff:
        "PBKDF2 is less resistant to GPU cracking than Argon2. The current 100,000 iterations sits below today's OWASP guidance for PBKDF2-SHA256 and should be raised before release.",
    },
  ],

  links: [],

  lessons: [
    "The strongest security control is often an architecture decision rather than a feature: removing data from a system beats protecting it there.",
    "Assumptions need checking. Browsers do not encrypt IndexedDB at rest — protection on the device depends on the operating system's disk encryption — so the design must say so rather than imply otherwise.",
    "Building version one in the cloud first was not wasted: it made the requirements, the scoring model, and the real cost of compliance concrete enough to justify the redesign.",
  ],

  media: {
    screenshots: [
      {
        src: "/projects/fitreppro/dashboard.webp",
        alt: "FitRepPro user dashboard with tools to import RS and RO profiles, a Marine search, and a Reporting Senior performance matrix ranking five sergeants by fitness report score, relative value, and cumulative relative value.",
        caption:
          "The dashboard: a Reporting Senior's Marines ranked by fitness report score and relative value. Sample data.",
        width: 1281,
        height: 863,
      },
      {
        src: "/projects/fitreppro/report.webp",
        alt: "FitRepPro fitness report view for a sample sergeant, showing a 3.71 fitness report score, 95.01% relative value, a rank of 8 of 32 sergeants, and a billet description with a Copy Text button.",
        caption:
          "A report view: score, relative value, and rank among peers, with the billet description ready to copy. Sample data.",
        width: 752,
        height: 847,
      },
    ],
  },

  competencies: [
    "cloud-architecture",
    "serverless",
    "authn-authz",
    "data-protection",
    "infrastructure-as-code",
    "ai-integration",
  ],
} satisfies Project;
