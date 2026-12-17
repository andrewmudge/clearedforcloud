import { STATUS_DESCRIPTION, STATUS_LABEL } from "@/lib/projects";
import type { ProjectStatus } from "@/lib/types";

const STYLE: Record<ProjectStatus, { color: string; background: string }> = {
  production: {
    color: "var(--status-production)",
    background: "var(--status-production-bg)",
  },
  prototype: {
    color: "var(--status-prototype)",
    background: "var(--status-prototype-bg)",
  },
  concept: {
    color: "var(--status-concept)",
    background: "var(--status-concept-bg)",
  },
  archived: {
    color: "var(--status-archived)",
    background: "var(--status-archived-bg)",
  },
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[0.7rem] font-medium tracking-wide uppercase"
      style={STYLE[status]}
      title={STATUS_DESCRIPTION[status]}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ background: STYLE[status].color }}
      />
      {STATUS_LABEL[status]}
    </span>
  );
}
