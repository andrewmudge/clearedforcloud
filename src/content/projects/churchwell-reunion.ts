import type { Project } from "@/lib/types";

export const churchwellReunion = {
  slug: "churchwell-reunion",
  title: "Churchwell Family Reunion",
  tagline:
    "A private platform for a large family reunion: sign-ups, photo sharing, family email, and live tournament scoring.",
  status: "production",
  statusNote: "In use by the family since 2025",
  visibility: "public",
  featured: false,
  thumbnail: {
    src: "/projects/churchwell-reunion/thumb.webp",
    alt: "Churchwell Family Reunion home page.",
    width: 800,
    height: 500,
  },
  order: 7,
  period: { start: "2025-07" },
  role: "Sole architect and developer",

  summary:
    "One of my first AWS applications, and still in use: a private site for an extended family's reunion. Approved family members sign in to register attendees, share photos by year, receive family-wide email, and follow live tournament brackets during the event. It has been improved continuously, including a performance fix and a security clean-up that came from reviewing my own earlier work.",

  problem:
    "Reunion logistics lived in group texts and scattered photo albums. The family wanted one private place for sign-ups, announcements, and photos, open only to relatives, and simple enough for every generation to use.",

  solution:
    "Cognito handles sign-in, and an allowlist in DynamoDB decides who may join. Lambda functions handle photo upload, listing, and deletion against S3, user administration, and family-wide email through SES. During the reunion, a tournament page runs brackets with live scoring across several games at once.",

  contributions: [
    "Designed and built the site, the AWS backend, and the CDK infrastructure.",
    "Replaced a slow photo listing (one S3 request per photo) with a single DynamoDB query against a metadata table.",
    "Removed public Lambda Function URLs so that the backend functions are invoked only by the site's server with IAM credentials.",
    "Added family-wide email with attachments, sign-up confirmations, and live tournament brackets.",
  ],

  infrastructure: [
    {
      service: "Amazon Cognito",
      purpose: "Sign-in, with a post-confirmation trigger for new members.",
    },
    {
      service: "Amazon DynamoDB",
      purpose:
        "Allowlist of approved family emails, and photo metadata keyed by year.",
    },
    { service: "Amazon S3", purpose: "Photo storage." },
    {
      service: "AWS Lambda",
      purpose:
        "Photo operations, user administration, broadcasts, and email events.",
    },
    {
      service: "Amazon SES",
      purpose: "Family-wide email and sign-up confirmations.",
    },
    { service: "AWS CDK", purpose: "All AWS resources defined as code." },
  ],

  stack: [
    {
      layer: "Frontend",
      items: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    },
    { layer: "Backend", items: ["Lambda", "DynamoDB", "S3", "SES", "Cognito"] },
    { layer: "Delivery", items: ["AWS CDK", "Vercel"] },
  ],

  security: [
    {
      control: "Allowlist-gated membership",
      implementation:
        "Only email addresses on a family allowlist in DynamoDB can register.",
      rationale:
        "A private family site should not be open to anyone with an email address.",
    },
    {
      control: "Session tokens in HttpOnly cookies",
      implementation:
        "Authentication tokens are kept in HttpOnly cookies, out of reach of page scripts.",
      rationale: "Reduces the impact of any cross-site scripting bug.",
    },
    {
      control: "No public function endpoints",
      implementation:
        "Backend Lambda functions were originally reachable through Function URLs. I removed those permissions and URLs; the site's server now invokes the functions directly with IAM.",
      rationale:
        "Every public endpoint is attack surface. Functions that only the server needs should only be callable by the server.",
    },
  ],

  decisions: [
    {
      decision:
        "Store photo metadata in DynamoDB instead of reading it from S3",
      alternatives: ["List objects and read each object's metadata from S3"],
      rationale:
        "Reading metadata meant one S3 request per photo. A metadata table written at upload time turns a gallery load into a single query.",
      tradeoff:
        "Uploads now write to two places and must keep them consistent.",
    },
  ],

  outcomes: [
    {
      label: "Gallery load time",
      detail:
        "From 5–20 seconds to under 500 ms for a 72-photo year, by replacing per-photo S3 requests with one DynamoDB query.",
      source: "Performance optimization summary in the project repository",
    },
    {
      label: "Smaller attack surface",
      detail:
        "Public Lambda Function URLs removed; functions invoked only from the server.",
      source: "Commit history, November 2026",
    },
  ],

  links: [
    {
      label: "churchwellreunion.com",
      href: "https://www.churchwellreunion.com",
      kind: "live",
    },
    {
      label: "Source on GitHub",
      href: "https://github.com/andrewmudge/cfr-next-cdk-app",
      kind: "source",
    },
  ],

  lessons: [
    "Revisiting early work with fresh eyes found real issues — an N+1 request pattern and public function endpoints — that were invisible when the project was new.",
    "Designing for the least technical user in the family produced a better interface for everyone.",
  ],

  media: {
    screenshots: [
      {
        src: "/projects/churchwell-reunion/home.webp",
        alt: "Churchwell Family Reunion home page with the reunion crest, event dates, and venue.",
        caption:
          "The public landing page. Sign-ups, photos, and family email are for approved family members who sign in.",
        width: 1280,
        height: 800,
      },
    ],
  },

  competencies: [
    "cloud-architecture",
    "serverless",
    "authn-authz",
    "api-security",
    "infrastructure-as-code",
  ],
} satisfies Project;
