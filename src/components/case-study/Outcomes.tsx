import type { Outcome } from "@/lib/types";

export function Outcomes({ outcomes }: { outcomes: Outcome[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {outcomes.map((o) => (
        <li
          key={o.label}
          className="rounded-lg border border-line bg-surface p-5"
        >
          <p className="font-serif text-xl font-medium text-ink">{o.label}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {o.detail}
          </p>
          <p className="mt-3 text-xs text-ink-subtle">Source: {o.source}</p>
        </li>
      ))}
    </ul>
  );
}
