import type { SecurityControl } from "@/lib/types";

export function SecurityControls({
  controls,
}: {
  controls: SecurityControl[];
}) {
  return (
    <ol className="grid gap-4 md:grid-cols-2">
      {controls.map((c, i) => (
        <li
          key={c.control}
          className="flex flex-col rounded-lg border border-line bg-surface p-5"
        >
          <p className="label-mono">Control {String(i + 1).padStart(2, "0")}</p>
          <h3 className="mt-2 font-medium text-ink">{c.control}</h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
            {c.implementation}
          </p>
          <p className="mt-4 border-t border-line pt-3 text-sm leading-relaxed text-ink-muted">
            <span className="font-medium text-ink">Why it matters: </span>
            {c.rationale}
          </p>
        </li>
      ))}
    </ol>
  );
}
