import type { Project } from "@/lib/types";

export const serverlessEventBooking = {
  slug: "serverless-event-booking",
  title: "Serverless Event Booking",
  tagline:
    "Seat-limited session registration for a sample AWS workshop: Cognito accounts, atomic bookings, and email confirmations on Lambda.",
  status: "prototype",
  statusNote: "Demo application for a sample workshop, built June 2025",
  visibility: "public",
  featured: false,
  thumbnail: {
    src: "/projects/serverless-event-booking/thumb.webp",
    alt: "AWS Weekend Workshop landing page.",
    width: 800,
    height: 500,
  },
  order: 9,
  period: { start: "2025-06", end: "2025-06" },
  role: "Sole developer",

  summary:
    "A conference-style registration app for a sample event, “AWS Weekend Workshop.” Visitors create an account, confirm their email, browse sessions by day, and book a seat, and each booking triggers a confirmation email. The frontend is a static Next.js export on S3; the backend is seven Lambda functions behind API Gateway, deployed with the Serverless Framework. It is an early project of mine, so this write-up also records what I would change after reviewing it later.",

  problem:
    "Sessions with limited seats need registration that never oversells a session and never books the same person twice, even when people book at the same moment. Attendees also expect an account where they can see what they booked, and an immediate confirmation.",

  solution:
    "Seven Lambda functions sit behind API Gateway: sign-up, email confirmation, sign-in, saving the user profile, listing sessions, booking, and listing a user's registrations. Cognito holds the accounts, and DynamoDB holds sessions, registrations, and user profiles. A booking is a single DynamoDB transaction: it decrements the session's remaining seats only if one is left, and writes the registration only if it does not already exist, so a full session or a duplicate booking fails cleanly. SES then sends the confirmation. GitHub Actions builds the static site and syncs it to S3 on every push to main.",

  contributions: [
    "Built the frontend, the seven Lambda functions, and the Serverless Framework configuration.",
    "Implemented atomic booking with a DynamoDB transaction that enforces seat limits and prevents duplicate registrations.",
    "Integrated Cognito sign-up, email confirmation, and password sign-in through Lambda.",
    "Set up a GitHub Actions pipeline that builds the site and deploys it to S3 on every push to main.",
    "Added SES confirmation emails and a seed script for session data.",
  ],

  architecture: {
    title: "Serverless Event Booking architecture",
    caption:
      "A static Next.js frontend on S3 calls API Gateway. Lambda functions handle accounts through Cognito, bookings through DynamoDB, and confirmations through SES.",
    lanes: [
      {
        id: "users",
        label: "Users",
        tone: "neutral",
        nodes: [{ id: "attendee", label: "Attendee", detail: "browser" }],
      },
      {
        id: "web",
        label: "Frontend",
        tone: "external",
        nodes: [
          {
            id: "site",
            label: "Next.js static site",
            detail: "S3 website hosting",
          },
          { id: "ci", label: "GitHub Actions", detail: "build · sync to S3" },
        ],
      },
      {
        id: "api",
        label: "AWS · API",
        tone: "boundary",
        nodes: [
          { id: "apigw", label: "API Gateway", detail: "REST · 7 routes" },
        ],
      },
      {
        id: "compute",
        label: "AWS · compute",
        tone: "boundary",
        nodes: [
          {
            id: "fns",
            label: "Lambda functions",
            detail: "auth · sessions · booking",
          },
        ],
      },
      {
        id: "data",
        label: "AWS · identity & data",
        tone: "boundary",
        nodes: [
          { id: "cognito", label: "Cognito", detail: "accounts · email codes" },
          {
            id: "ddb",
            label: "DynamoDB",
            detail: "sessions · registrations",
          },
          { id: "ses", label: "SES", detail: "confirmations" },
        ],
      },
    ],
    edges: [
      { from: "attendee", to: "site" },
      { from: "ci", to: "site", label: "deploy" },
      { from: "site", to: "apigw" },
      { from: "apigw", to: "fns" },
      { from: "fns", to: "cognito" },
      { from: "fns", to: "ddb", label: "transaction" },
      { from: "fns", to: "ses" },
    ],
  },

  infrastructure: [
    {
      service: "API Gateway + Lambda",
      purpose:
        "A REST API with seven routes, each backed by its own Node.js 20 function written in TypeScript and bundled with esbuild.",
    },
    {
      service: "Amazon Cognito",
      purpose:
        "User accounts with email confirmation and password sign-in, called from Lambda.",
    },
    {
      service: "Amazon DynamoDB",
      purpose:
        "Tables for sessions, registrations, and user profiles, with a secondary index for looking up a user's registrations.",
    },
    {
      service: "Amazon SES",
      purpose: "Booking confirmation emails.",
    },
    {
      service: "Amazon S3",
      purpose: "Static website hosting for the exported Next.js frontend.",
    },
    {
      service: "Serverless Framework",
      purpose:
        "Defines the functions, routes, and IAM role, and deploys them through CloudFormation.",
    },
  ],

  stack: [
    {
      layer: "Frontend",
      items: ["Next.js (static export)", "React", "TypeScript", "Tailwind CSS"],
    },
    {
      layer: "Backend",
      items: ["API Gateway", "Lambda", "Cognito", "DynamoDB", "SES"],
    },
    {
      layer: "Delivery",
      items: ["Serverless Framework", "GitHub Actions", "Amazon S3"],
    },
  ],

  security: [
    {
      control: "Atomic, conditional writes",
      implementation:
        "Each booking is one DynamoDB transaction with two conditions: seats must remain, and the registration must not already exist.",
      rationale:
        "Prevents overselling and double-booking under concurrent requests without locks or a queue.",
    },
    {
      control: "Server-side Cognito calls",
      implementation:
        "Sign-up, confirmation, and sign-in run in Lambda, which computes Cognito's secret hash; the browser never handles the app client secret.",
      rationale: "Keeps the client secret out of the frontend bundle.",
    },
  ],

  decisions: [
    {
      decision: "A DynamoDB transaction for each booking",
      alternatives: [
        "Read the seat count, then write (two calls)",
        "A relational database with row locking",
      ],
      rationale:
        "One request both checks capacity and records the booking, so simultaneous bookings cannot oversell a session.",
      tradeoff:
        "Transactional writes consume twice the write capacity of ordinary writes.",
    },
    {
      decision: "Static frontend on S3 with a separate API",
      alternatives: ["A server-rendered Next.js app on a server"],
      rationale:
        "No servers to run: the frontend is files, and the API scales per request.",
      tradeoff:
        "S3 website hosting serves plain HTTP; HTTPS needs CloudFront in front of the bucket.",
    },
  ],

  lessons: [
    "Identity should come from a verified token at the API, not from fields the browser sends. Today I would put a Cognito authorizer on API Gateway and take the user from its claims.",
    "Credentials belong in a secrets store, not in deployment configuration in the repository. The same applies to the long-lived IAM keys the deploy pipeline used, which I now replace with OIDC federation.",
    "The Lambda role could reach every DynamoDB table in the region, and Cognito and SES without resource limits. Scoping each function to its own table and actions is the least-privilege version.",
    "The session token was kept in a cookie that page scripts can read, which exposes it to any cross-site scripting bug. An HttpOnly cookie set by the server is safer.",
  ],

  media: {
    screenshots: [
      {
        src: "/projects/serverless-event-booking/sessions.webp",
        alt: "AWS Weekend Workshop session list by day, showing booked sessions marked Registered, one marked Full, and seats remaining for each.",
        caption:
          "Sessions by day with live seat counts; a full session can no longer be booked.",
        width: 840,
        height: 776,
      },
      {
        src: "/projects/serverless-event-booking/sign-in.webp",
        alt: "“Reserve Your Spot” sign-in form with Sign In and Register tabs, email and password fields, and a Login button.",
        caption: "Account sign-in and registration, backed by Cognito.",
        width: 805,
        height: 592,
      },
      {
        src: "/projects/serverless-event-booking/confirmation-email.webp",
        alt: "Email titled Event Registration Confirmation, sent via amazonses.com, confirming a booking for Introduction to AWS Cloud Fundamentals on Friday at 9:00 AM.",
        caption: "The SES confirmation email sent after each booking.",
        width: 1280,
        height: 351,
      },
      {
        src: "/projects/serverless-event-booking/deploy-pipeline.webp",
        alt: "GitHub Actions run history for the Deploy to S3 workflow, with early failed runs followed by successful ones.",
        caption:
          "The deploy pipeline's history, including the failed runs it took to get the static export and bucket settings right.",
        width: 1280,
        height: 758,
      },
    ],
  },

  competencies: ["serverless", "authn-authz", "cloud-architecture"],
} satisfies Project;
