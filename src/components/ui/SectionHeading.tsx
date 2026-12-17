import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  children,
  id,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  id?: string;
}) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? <p className="label-mono mb-3">{eyebrow}</p> : null}
      <h2
        id={id}
        className="font-serif text-3xl leading-tight font-medium tracking-tight text-ink sm:text-4xl"
      >
        {title}
      </h2>
      {children ? (
        <div className="mt-4 text-lg leading-relaxed text-ink-muted">
          {children}
        </div>
      ) : null}
    </div>
  );
}
