import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import profilePic from "../../../public/profile.webp";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { competencies } from "@/content/competencies";
import {
  certifications,
  clearance,
  education,
  experience,
  story,
} from "@/content/profile";
import { site } from "@/content/site";
import { getPublishedProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "About",
  description:
    "Former Marine Corps F-35B pilot with 12 years of service, now designing and building secure cloud systems on AWS. Background, experience, education, and certification.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const projects = getPublishedProjects();

  return (
    <>
      <Container className="pt-16 sm:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_17rem]">
          <header>
            <p className="label-mono">About</p>
            <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight font-medium tracking-tight text-ink sm:text-5xl">
              Pilot, builder, and translator between technology and the people
              who rely on it.
            </h1>
            <div className="prose-brief mt-8 text-lg">
              {story.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </header>
          <div className="order-first lg:order-none">
            <Image
              src={profilePic}
              alt="Portrait of Andrew Mudge"
              sizes="(min-width: 1024px) 17rem, 12rem"
              className="aspect-[4/5] w-48 rounded-xl border border-line object-cover lg:w-full"
            />
          </div>
        </div>
      </Container>

      <Container as="section" className="pt-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Résumé" title="Experience" />
          {site.resumeHref ? (
            <ButtonLink href={site.resumeHref} variant="secondary" external>
              Download résumé (PDF)
            </ButtonLink>
          ) : null}
        </div>
        <ol className="mt-10 space-y-6">
          {experience.map((e) => (
            <li
              key={e.organization}
              className="grid gap-4 rounded-xl border border-line bg-surface p-6 sm:p-8 md:grid-cols-[14rem_1fr]"
            >
              <div>
                <p className="label-mono">{e.period}</p>
              </div>
              <div>
                <h3 className="font-serif text-2xl font-medium text-ink">
                  {e.organization}
                </h3>
                <p className="mt-1 text-ink-muted">{e.role}</p>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-muted marker:text-line-strong">
                  {e.points.map((point) => (
                    <li key={point} className="leading-relaxed">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-6">
            <h3 className="label-mono">Education</h3>
            {education.map((ed) => (
              <div key={ed.institution} className="mt-3">
                <p className="font-medium text-ink">{ed.credential}</p>
                <p className="text-sm text-ink-muted">
                  {ed.institution}, {ed.year}
                </p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-line bg-surface p-6">
            <h3 className="label-mono">Certification</h3>
            {certifications.map((c) => (
              <div key={c.name} className="mt-3">
                <p className="font-medium text-ink">{c.name}</p>
                <p className="text-sm text-ink-muted">{c.issuer}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-line bg-surface p-6">
            <h3 className="label-mono">Clearance</h3>
            <p className="mt-3 font-medium text-ink">{clearance}</p>
          </div>
        </div>
      </Container>

      <Container as="section" className="pt-24">
        <SectionHeading eyebrow="Evidence" title="Where each skill shows up">
          Each mark points to concrete evidence in that project&apos;s case
          study. Empty cells are deliberate — I only mark a skill where the work
          actually demonstrates it.
        </SectionHeading>
        <div
          className="mt-10 overflow-x-auto rounded-xl border border-line bg-surface"
          tabIndex={0}
          role="region"
          aria-label="Competency evidence by project (scrolls horizontally)"
        >
          <table className="w-full min-w-[48rem] text-left text-sm">
            <caption className="sr-only">
              Competencies demonstrated by each project
            </caption>
            <thead className="bg-sunken">
              <tr>
                <th scope="col" className="label-mono px-4 py-3 font-normal">
                  Competency
                </th>
                {projects.map((p) => (
                  <th
                    key={p.slug}
                    scope="col"
                    className="px-3 py-3 text-center text-xs font-medium text-ink"
                  >
                    <Link
                      href={`/projects/${p.slug}`}
                      className="hover:text-accent"
                    >
                      {p.title.split(" —")[0]}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {competencies.map((c) => (
                <tr key={c.id}>
                  <th
                    scope="row"
                    className="px-4 py-2.5 font-normal text-ink"
                    title={c.description}
                  >
                    {c.label}
                  </th>
                  {projects.map((p) => {
                    const has = p.competencies.includes(c.id);
                    return (
                      <td key={p.slug} className="px-3 py-2.5 text-center">
                        {has ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="inline-block size-2.5 rounded-full bg-accent"
                            />
                            <span className="sr-only">Yes</span>
                          </>
                        ) : (
                          <span className="sr-only">No</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </>
  );
}
