import type { StackLayer } from "@/lib/types";

/** Technology grouped by layer — a readable table, not a wall of badges. */
export function TechStack({ stack }: { stack: StackLayer[] }) {
  return (
    <dl className="divide-y divide-line rounded-lg border border-line bg-surface">
      {stack.map((layer) => (
        <div
          key={layer.layer}
          className="grid gap-1 px-5 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6"
        >
          <dt className="label-mono pt-0.5">{layer.layer}</dt>
          <dd className="text-ink">{layer.items.join(" · ")}</dd>
        </div>
      ))}
    </dl>
  );
}
