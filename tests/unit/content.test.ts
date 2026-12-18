import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { competencies } from "@/content/competencies";
import * as profile from "@/content/profile";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { getFeaturedProjects, getPublishedProjects } from "@/lib/projects";

const published = getPublishedProjects();
const competencyIds = new Set(competencies.map((c) => c.id));

describe("project data model", () => {
  it("has unique, URL-safe slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has unique display order values", () => {
    const orders = projects.map((p) => p.order);
    expect(new Set(orders).size).toBe(orders.length);
  });

  it("features exactly three published projects", () => {
    expect(getFeaturedProjects()).toHaveLength(3);
  });

  it("has at most one spotlight project, and it is featured", () => {
    const spot = published.filter((p) => p.spotlight);
    expect(spot.length).toBeLessThanOrEqual(1);
    for (const p of spot) expect(p.featured).toBe(true);
  });

  it.each(published.map((p) => [p.slug, p] as const))(
    "%s has a card thumbnail that exists",
    (_slug, p) => {
      expect(p.thumbnail, "thumbnail").toBeDefined();
      expect(existsSync(join(process.cwd(), "public", p.thumbnail!.src))).toBe(
        true,
      );
    },
  );

  it.each(published.map((p) => [p.slug, p] as const))(
    "%s has the required case-study fields",
    (_slug, p) => {
      for (const field of [
        "title",
        "tagline",
        "summary",
        "problem",
        "solution",
        "role",
      ] as const) {
        expect(p[field].trim().length, field).toBeGreaterThan(0);
      }
      expect(p.contributions.length).toBeGreaterThan(0);
      expect(p.stack.length).toBeGreaterThan(0);
      expect(p.competencies.length).toBeGreaterThan(0);
      expect(p.period.start).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      if (p.period.end) {
        expect(p.period.end).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
        expect(p.period.end >= p.period.start).toBe(true);
      }
    },
  );

  it.each(published.map((p) => [p.slug, p] as const))(
    "%s only references known competencies",
    (_slug, p) => {
      for (const id of p.competencies)
        expect(competencyIds.has(id), id).toBe(true);
      expect(new Set(p.competencies).size).toBe(p.competencies.length);
    },
  );

  it.each(
    published.filter((p) => p.architecture).map((p) => [p.slug, p] as const),
  )("%s has a consistent architecture diagram", (_slug, p) => {
    const ids = p.architecture!.lanes.flatMap((l) => l.nodes.map((n) => n.id));
    expect(new Set(ids).size, "node ids must be unique").toBe(ids.length);
    for (const e of p.architecture!.edges) {
      expect(ids, `edge from ${e.from}`).toContain(e.from);
      expect(ids, `edge to ${e.to}`).toContain(e.to);
    }
  });

  it.each(published.map((p) => [p.slug, p] as const))(
    "%s links use HTTPS and media files exist",
    (_slug, p) => {
      for (const link of p.links ?? [])
        expect(link.href).toMatch(/^https:\/\//);
      for (const shot of p.media?.screenshots ?? []) {
        expect(
          existsSync(join(process.cwd(), "public", shot.src)),
          shot.src,
        ).toBe(true);
        expect(shot.alt.trim().length).toBeGreaterThan(0);
      }
      for (const v of p.media?.videos ?? []) {
        if (!("src" in v)) continue;
        for (const file of [v.src, v.poster])
          expect(existsSync(join(process.cwd(), "public", file)), file).toBe(
            true,
          );
      }
    },
  );
});

/*
 * Guards against copy-paste leaks from internal project docs, which contain
 * account IDs, ARNs, resource IDs, and phone numbers. Nothing like this may
 * ever be published.
 */
describe("published content does not leak identifiers or overclaim", () => {
  const corpus = JSON.stringify({
    projects: published,
    profile,
    site,
    competencies,
  });

  const forbidden: [string, RegExp][] = [
    ["12-digit AWS account ID", /(?<!\d)\d{12}(?!\d)/],
    ["ARN", /arn:aws[a-z-]*:/i],
    ["AWS access key ID", /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
    ["API Gateway endpoint", /execute-api\.[a-z0-9-]+\.amazonaws\.com/i],
    ["Cognito user pool ID", /\b[a-z]{2}-[a-z]+-\d_[A-Za-z0-9]{6,}\b/],
    ["CloudFront distribution domain", /\b[a-z0-9]{10,}\.cloudfront\.net\b/i],
    [
      "Stripe object ID or key",
      /\b(acct|we|rk|sk|pk|whsec)_(live_|test_)?[A-Za-z0-9]{8,}\b/,
    ],
    ["Twilio SID", /\b(AC|SK|MG|BN|BU)[0-9a-f]{32}\b/],
    ["phone number", /\(?\b\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/],
    [
      "clearance level",
      /\b(top secret|ts\/sci|sci eligible|secret clearance)\b/i,
    ],
    [
      "unheld AWS certification",
      /aws certified|solutions architect\s*[–-]\s*associate|security\s*[–-]\s*specialty/i,
    ],
    [
      "generic marketing language",
      /\b(passionate|cutting-edge|synergy|leverag(e|ing)|world-class|rockstar)\b/i,
    ],
  ];

  it.each(forbidden)("contains no %s", (_name, pattern) => {
    const match = corpus.match(pattern);
    expect(match?.[0] ?? null).toBeNull();
  });

  it("publishes only the site's own email address", () => {
    const emails =
      corpus.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
    for (const email of emails) expect(email).toBe(site.email);
  });

  it("states the clearance without a level", () => {
    expect(profile.clearance).toBe("Active security clearance");
  });
});
