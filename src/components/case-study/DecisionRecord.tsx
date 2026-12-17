import type { Decision } from "@/lib/types";

/** Lightweight architecture decision records: decision, alternatives, rationale, trade-off. */
export function DecisionRecord({ decisions }: { decisions: Decision[] }) {
  return (
    <ol className="space-y-4">
      {decisions.map((d, i) => (
        <li
          key={d.decision}
          className="rounded-lg border border-line bg-surface p-5 sm:p-6"
        >
          <p className="label-mono">
            Decision {String(i + 1).padStart(2, "0")}
          </p>
          <h3 className="mt-2 font-serif text-xl font-medium text-ink">
            {d.decision}
          </h3>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-[9rem_1fr]">
            <dt className="label-mono pt-0.5">Considered</dt>
            <dd className="text-ink-muted">{d.alternatives.join("; ")}</dd>
            <dt className="label-mono pt-0.5">Why</dt>
            <dd className="leading-relaxed text-ink-muted">{d.rationale}</dd>
            {d.tradeoff ? (
              <>
                <dt className="label-mono pt-0.5">Trade-off</dt>
                <dd className="leading-relaxed text-ink-muted">{d.tradeoff}</dd>
              </>
            ) : null}
          </dl>
        </li>
      ))}
    </ol>
  );
}
