import { getCompetency } from "@/content/competencies";
import type { CompetencyId } from "@/lib/types";

export function CompetencyList({ ids }: { ids: CompetencyId[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {ids.map((id) => {
        const c = getCompetency(id);
        return (
          <li
            key={id}
            title={c.description}
            className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted"
          >
            {c.label}
          </li>
        );
      })}
    </ul>
  );
}
