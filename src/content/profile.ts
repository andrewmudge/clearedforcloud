/**
 * Professional profile. Every statement here must be verifiable.
 * Do not name or describe the current employer.
 */

export const hero = {
  eyebrow: "Cloud solutions · Security-minded architecture",
  headline:
    "I build secure cloud systems, and I can explain every decision behind them.",
  intro:
    "I spent 12 years as a U.S. Marine Corps officer and F-35B pilot, and today I work as a senior analyst in the defense industry. I also design and ship serverless platforms on AWS — from a live booking and payments system for a small business to a privacy-first tool built to keep controlled Marine Corps personnel records off any server — and I write down why each design choice was made.",
  credentials: [
    "Active security clearance",
    "1,000+ flight hours, including combat",
    "Every project designed and built solo",
  ],
};

export interface ProofPoint {
  value: string;
  label: string;
  href: string;
}

/** Short, verifiable claims shown under the hero. Each links to its evidence. */
export const proofPoints: ProofPoint[] = [
  {
    value: "Live on AWS",
    label:
      "Online booking, card-on-file payments, and three role-separated portals for a cleaning company, open to the public since November 2026.",
    href: "/projects/palafox-cleaning",
  },
  {
    value: "No stored cloud keys",
    label:
      "The web tier reaches AWS through OIDC federation and short-lived credentials — a pattern I moved to after using long-lived keys on an earlier build.",
    href: "/projects/palafox-cleaning#security",
  },
  {
    value: "18 findings, rated",
    label:
      "A self-run security review of a SaaS I ran in production: each finding severity-rated, with remediation, verification, or a recorded risk acceptance.",
    href: "/projects/webpresa#security",
  },
];

/** How I work — framed around the customer engagement, with evidence from the projects. */
export const approach = [
  {
    step: "Discover",
    summary:
      "Start from the business problem and the constraints, not the technology.",
    example:
      "Palafox needed online booking that never double-books and never charges a card before the job is done. Those two rules shaped the data model and the payment flow.",
  },
  {
    step: "Design",
    summary:
      "Choose the simplest architecture that meets the requirement, and record what was rejected.",
    example:
      "FitRepPro started with a cloud backend, then moved all processing into the browser so sensitive records never reach a server.",
  },
  {
    step: "Build",
    summary:
      "Infrastructure as code, least-privilege access, and tests around the rules that matter.",
    example:
      "Every project defines its AWS resources in CDK; Palafox's booking rules run against a local DynamoDB in its test suite.",
  },
  {
    step: "Operate",
    summary:
      "Alarms, budgets, runbooks, and an honest record of what is still open.",
    example:
      "Webpresa ran with a CloudWatch dashboard, spend alarms, operational runbooks, and a findings register that listed open items alongside fixed ones.",
  },
];

export const story = [
  "I flew the F-35B for the Marine Corps. A fifth-generation jet is a flying network of sensors and software, and flying it well means understanding the systems behind the display: what the jet is telling you, how sure it is, and what you do when the picture is incomplete. Combat flying added the rest — clear briefings, disciplined checklists, honest debriefs, and decisions made with incomplete information.",
  "After the Marine Corps I moved into defense analysis, where my work runs on Linux virtual machines, Python and other scripting, and containers. Alongside that job I've built software for my family, for my own businesses, and for problems I knew from the military. I learned AWS by shipping real systems: a booking and payments platform for a cleaning company, a website-as-a-service pipeline for local businesses, a fighter aviation newsletter with an automated news desk, and a privacy-first tool for Marine Corps fitness reports.",
  "What carried over from aviation is less about technology and more about method. Brief the plan, know the failure modes, build in checks, and debrief honestly. In software that means reviewing security before launch, writing down each decision and the alternatives it beat, and keeping a list of what is still open instead of pretending it is finished.",
  "My background spans both sides of the market: commercial systems built for small businesses that had to earn their keep, and a career in defense, where clearances, controlled data, and compliance shape how every job gets done. The part of this work I enjoy most is the conversation with the customer: understanding the problem in their terms, designing a credible solution, showing it working, and explaining the trade-offs to engineers and executives alike.",
];

export interface ExperienceEntry {
  organization: string;
  role: string;
  period?: string;
  points: string[];
}

export const experience: ExperienceEntry[] = [
  {
    organization: "Defense industry",
    role: "Senior Analyst",
    period: "Current role",
    points: [
      "Perform detailed analysis of advanced weapon system employment.",
      "Work hands-on in Linux virtual machines, with Python and other scripting, and with containers.",
    ],
  },
  {
    organization: "Independent — founder and builder",
    role: "Cloud applications, designed and built solo",
    period: "2025 – present",
    points: [
      "Founded and built Palafox Cleaning Company's booking, payments, HR, and customer platform on AWS serverless; open to the public since November 2026.",
      "Built and operated Webpresa, a website-as-a-service platform with an automated discovery and scanning pipeline, on separate development and production AWS accounts; shut it down when it wasn't bringing in enough business.",
      "Built The Ready Room, a fighter aviation newsletter site with an AWS Step Functions news desk and a multi-account AWS Organizations setup.",
      "Designed FitRepPro, a privacy-first fitness report tool, and moved it from a cloud backend to a zero-knowledge browser architecture.",
    ],
  },
  {
    organization: "United States Marine Corps",
    role: "Officer and F-35B pilot",
    period: "12 years of service",
    points: [
      "Flew the F-35B, a fifth-generation, software-defined aircraft, with 1,000+ flight hours including combat operations.",
      "Planned, briefed, and debriefed complex missions; operated in high-stakes environments where clear communication and disciplined decision-making were mandatory.",
    ],
  },
];

export const education = [
  {
    institution: "San Diego State University",
    credential: "B.S., Mechanical Engineering",
    year: "2014",
  },
];

export const certifications = [
  {
    name: "Google Cybersecurity Professional Certificate",
    issuer: "Google",
  },
];

export const clearance = "Active security clearance";
