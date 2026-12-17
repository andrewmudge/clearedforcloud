import type { Diagram, DiagramLane, DiagramNode } from "@/lib/types";

/*
 * Data-driven architecture diagram, laid out at build time as plain SVG.
 *
 * - Lanes are columns; nodes are stacked and vertically centered in each lane.
 * - Edges between adjacent lanes are smooth curves through the gap.
 * - Edges that skip lanes (or go backwards across lanes) are routed
 *   orthogonally: down a riser in the gap, along a corridor below all nodes,
 *   and up a riser next to the target — so they never cross a node.
 * - Ports are spread so several edges on one node side do not overlap.
 * No client JavaScript; a text equivalent is rendered alongside.
 */

const LANE_W = 150;
const LANE_GAP = 76;
const PAD = 12;
const HEADER_H = 42;
const NODE_W = LANE_W - 16;
const NODE_H = 64;
const NODE_GAP = 16;
const LANE_PAD_BOTTOM = 14;
const TRACK_GAP = 22; // vertical spacing between corridor tracks
const RISER_STEP = 9; // horizontal spacing between risers sharing a gap
const CORNER = 6;

const LABEL_SIZE = 13;
const DETAIL_SIZE = 11;
const LABEL_CHAR_W = 6.6; // approx. width of a 13px semibold sans character
const DETAIL_CHAR_W = 5.45; // approx. width of an 11px sans character
const EDGE_LABEL_SIZE = 10;
const EDGE_LABEL_CHAR_W = 5.6;

type Side = "left" | "right";

interface PlacedNode extends DiagramNode {
  lane: number;
  x: number;
  y: number;
}

/** Greedy word wrap by estimated character width. */
function wrap(
  text: string,
  maxWidth: number,
  charWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length * charWidth <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1]}…`;
    return kept;
  }
  return lines;
}

/** Orthogonal polyline through `points`, with small rounded corners. */
function roundedPath(points: [number, number][]): string {
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];
    const inLen = Math.hypot(cx - px, cy - py);
    const outLen = Math.hypot(nx - cx, ny - cy);
    const r = Math.min(CORNER, inLen / 2, outLen / 2);
    const ax = cx - ((cx - px) / (inLen || 1)) * r;
    const ay = cy - ((cy - py) / (inLen || 1)) * r;
    const bx = cx + ((nx - cx) / (outLen || 1)) * r;
    const by = cy + ((ny - cy) / (outLen || 1)) * r;
    d += ` L ${ax} ${ay} Q ${cx} ${cy}, ${bx} ${by}`;
  }
  const [lx, ly] = points[points.length - 1];
  return `${d} L ${lx} ${ly}`;
}

function laneStyle(tone: DiagramLane["tone"]) {
  switch (tone) {
    case "boundary":
      return {
        fill: "var(--diagram-boundary-fill)",
        stroke: "var(--diagram-boundary)",
        dash: "5 4",
      };
    case "external":
      return {
        fill: "var(--diagram-external-fill)",
        stroke: "var(--line-strong)",
        dash: undefined,
      };
    default:
      return { fill: "transparent", stroke: "var(--line)", dash: undefined };
  }
}

export function ArchitectureDiagram({
  diagram,
  id,
}: {
  diagram: Diagram;
  id: string;
}) {
  const laneX = (i: number) => PAD + i * (LANE_W + LANE_GAP);
  const maxNodes = Math.max(...diagram.lanes.map((l) => l.nodes.length));
  const contentH = maxNodes * NODE_H + (maxNodes - 1) * NODE_GAP;

  // Place nodes, vertically centered within their lane.
  const nodes = new Map<string, PlacedNode>();
  diagram.lanes.forEach((lane, laneIndex) => {
    const stackH =
      lane.nodes.length * NODE_H + (lane.nodes.length - 1) * NODE_GAP;
    const startY = PAD + HEADER_H + (contentH - stackH) / 2;
    lane.nodes.forEach((node, i) => {
      if (nodes.has(node.id))
        throw new Error(
          `Diagram "${diagram.title}": duplicate node id ${node.id}`,
        );
      nodes.set(node.id, {
        ...node,
        lane: laneIndex,
        x: laneX(laneIndex) + (LANE_W - NODE_W) / 2,
        y: startY + i * (NODE_H + NODE_GAP),
      });
    });
  });

  // Classify edges and decide which node side each end attaches to.
  const attachments = diagram.edges.map((edge, index) => {
    const from = nodes.get(edge.from);
    const to = nodes.get(edge.to);
    if (!from || !to)
      throw new Error(
        `Diagram "${diagram.title}": unknown node in edge ${edge.from} → ${edge.to}`,
      );
    const span = to.lane - from.lane;
    let fromSide: Side;
    let toSide: Side;
    if (span > 0) [fromSide, toSide] = ["right", "left"];
    else if (span < 0) [fromSide, toSide] = ["left", "right"];
    else [fromSide, toSide] = ["right", "right"];
    const kind: "adjacent" | "corridor" | "loop" =
      span === 0 ? "loop" : Math.abs(span) === 1 ? "adjacent" : "corridor";
    return { edge, index, from, to, fromSide, toSide, kind };
  });

  // Corridor tracks below the nodes, one per long edge.
  const corridorEdges = attachments.filter((a) => a.kind === "corridor");
  const corridorTop = PAD + HEADER_H + contentH + 22;
  const trackY = new Map(
    corridorEdges.map((a, i) => [a.index, corridorTop + i * TRACK_GAP]),
  );
  const corridorH = corridorEdges.length
    ? 22 + (corridorEdges.length - 1) * TRACK_GAP + 12
    : 0;

  const laneH = HEADER_H + contentH + LANE_PAD_BOTTOM + corridorH;
  // Loops bulge past the right edge of their lane; give the last lane room for them.
  const lastLaneHasLoop = attachments.some(
    (a) => a.kind === "loop" && a.from.lane === diagram.lanes.length - 1,
  );
  const width =
    PAD * 2 +
    diagram.lanes.length * LANE_W +
    (diagram.lanes.length - 1) * LANE_GAP +
    (lastLaneHasLoop ? 24 : 0);
  const height = PAD * 2 + laneH;

  // Spread ports: edges sharing a node side get evenly spaced attachment points.
  const portKey = (nodeId: string, side: Side) => `${nodeId}:${side}`;
  const ports = new Map<string, { index: number; sortY: number }[]>();
  for (const a of attachments) {
    for (const [node, side, other] of [
      [a.from, a.fromSide, a.to],
      [a.to, a.toSide, a.from],
    ] as const) {
      const key = portKey(node.id, side);
      const list = ports.get(key) ?? [];
      // Corridor edges leave downward, so they sort to the bottom of a side.
      list.push({
        index: a.index,
        sortY:
          a.kind === "corridor" ? Number.MAX_SAFE_INTEGER - a.index : other.y,
      });
      ports.set(key, list);
    }
  }
  const portY = (node: PlacedNode, side: Side, edgeIndex: number) => {
    const list = [...(ports.get(portKey(node.id, side)) ?? [])].sort(
      (a, b) => a.sortY - b.sortY,
    );
    const pos = list.findIndex((p) => p.index === edgeIndex);
    const n = list.length;
    const spread = Math.min(NODE_H * 0.64, (n - 1) * 12);
    return (
      node.y +
      NODE_H / 2 -
      spread / 2 +
      (n === 1 ? 0 : (pos * spread) / (n - 1))
    );
  };

  // Risers in the same gap are offset so they do not overlap. Key: gap index + direction.
  const riserCount = new Map<string, number>();
  const nextRiser = (key: string) => {
    const n = riserCount.get(key) ?? 0;
    riserCount.set(key, n + 1);
    return n;
  };

  const edges = attachments.map((a) => {
    const x1 = a.fromSide === "right" ? a.from.x + NODE_W : a.from.x;
    const x2 = a.toSide === "right" ? a.to.x + NODE_W : a.to.x;
    const y1 = portY(a.from, a.fromSide, a.index);
    const y2 = portY(a.to, a.toSide, a.index);
    const key = `${a.edge.from}-${a.edge.to}-${a.index}`;

    if (a.kind === "corridor") {
      const ty = trackY.get(a.index)!;
      const forward = a.to.lane > a.from.lane;
      // Gap immediately beside the source lane, and beside the target lane.
      const srcGapStart = forward
        ? laneX(a.from.lane) + LANE_W
        : laneX(a.from.lane) - LANE_GAP;
      const dstGapStart = forward
        ? laneX(a.to.lane) - LANE_GAP
        : laneX(a.to.lane) + LANE_W;
      const srcOffset = nextRiser(`${srcGapStart}`) * RISER_STEP;
      const dstOffset = nextRiser(`${dstGapStart}`) * RISER_STEP;
      const gx1 = forward
        ? srcGapStart + 14 + srcOffset
        : srcGapStart + LANE_GAP - 14 - srcOffset;
      const gx2 = forward
        ? dstGapStart + LANE_GAP - 14 - dstOffset
        : dstGapStart + 14 + dstOffset;
      const d = roundedPath([
        [x1, y1],
        [gx1, y1],
        [gx1, ty],
        [gx2, ty],
        [gx2, y2],
        [x2, y2],
      ]);
      return {
        key,
        d,
        label: a.edge.label,
        mx: (gx1 + gx2) / 2,
        my: ty,
        maxW: Infinity,
      };
    }

    let c1x: number;
    let c2x: number;
    if (a.kind === "loop") {
      c1x = x1 + 36;
      c2x = x2 + 36;
    } else {
      const dx = Math.max(Math.abs(x2 - x1) / 2, 30);
      c1x = a.fromSide === "right" ? x1 + dx : x1 - dx;
      c2x = a.toSide === "left" ? x2 - dx : x2 + dx;
    }
    const d = `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`;
    const mx = (x1 + 3 * c1x + 3 * c2x + x2) / 8;
    const my = (y1 + y2) / 2;
    return { key, d, label: a.edge.label, mx, my, maxW: LANE_GAP - 8 };
  });

  // Lay out edge labels: wrap to fit the gap, then push overlapping labels apart vertically.
  const placedLabels: {
    key: string;
    lines: string[];
    x: number;
    y: number;
    w: number;
    h: number;
  }[] = [];
  for (const e of edges) {
    if (!e.label) continue;
    const lines = Number.isFinite(e.maxW)
      ? wrap(e.label, e.maxW - 10, EDGE_LABEL_CHAR_W, 2)
      : [e.label];
    const w = Math.max(...lines.map((l) => l.length)) * EDGE_LABEL_CHAR_W + 12;
    const h = lines.length * 12 + 6;
    let y = e.my - h / 2;
    const overlaps = (yy: number) =>
      placedLabels.some(
        (o) =>
          Math.abs(o.x - e.mx) < (o.w + w) / 2 + 2 &&
          yy < o.y + o.h + 2 &&
          yy + h + 2 > o.y,
      );
    for (let step = 1; overlaps(y) && step < 12; step++) {
      y =
        e.my -
        h / 2 +
        (step % 2 === 1 ? 1 : -1) * Math.ceil(step / 2) * (h + 4);
    }
    placedLabels.push({ key: e.key, lines, x: e.mx, y, w, h });
  }

  const titleId = `${id}-title`;
  const descId = `${id}-desc`;
  const nameOf = (nodeId: string) => nodes.get(nodeId)?.label ?? nodeId;

  return (
    <figure>
      <div
        className="overflow-x-auto rounded-lg border border-line bg-surface"
        tabIndex={0}
        role="region"
        aria-label={`${diagram.title} (scrolls horizontally)`}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
          className="block h-auto w-full min-w-[60rem]"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          <title id={titleId}>{diagram.title}</title>
          <desc id={descId}>{diagram.caption}</desc>
          <defs>
            <marker
              id={`${id}-arrow`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 0 L 10 5 L 0 10 z"
                style={{ fill: "var(--ink-subtle)" }}
              />
            </marker>
          </defs>

          {diagram.lanes.map((lane, laneIndex) => {
            const s = laneStyle(lane.tone);
            const x = laneX(laneIndex);
            return (
              <g key={lane.id}>
                <rect
                  x={x}
                  y={PAD}
                  width={LANE_W}
                  height={laneH}
                  rx={10}
                  style={{ fill: s.fill, stroke: s.stroke }}
                  strokeWidth={1}
                  strokeDasharray={s.dash}
                />
                {wrap(lane.label.toUpperCase(), LANE_W - 14, 6.4, 2).map(
                  (line, i, all) => (
                    <text
                      key={i}
                      x={x + LANE_W / 2}
                      y={PAD + (all.length === 1 ? 25 : 18 + i * 13)}
                      textAnchor="middle"
                      style={{
                        fill: "var(--ink-subtle)",
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.04em",
                      }}
                      fontSize={10.5}
                    >
                      {line}
                    </text>
                  ),
                )}
              </g>
            );
          })}

          <g
            fill="none"
            strokeWidth={1.3}
            style={{ stroke: "var(--ink-subtle)" }}
          >
            {edges.map((e) => (
              <path key={e.key} d={e.d} markerEnd={`url(#${id}-arrow)`} />
            ))}
          </g>

          {[...nodes.values()].map((node) => {
            const labelLines = wrap(node.label, NODE_W - 12, LABEL_CHAR_W, 2);
            const detailLines = node.detail
              ? wrap(
                  node.detail,
                  NODE_W - 12,
                  DETAIL_CHAR_W,
                  3 - labelLines.length,
                )
              : [];
            const blockH = labelLines.length * 16 + detailLines.length * 14;
            const top = node.y + (NODE_H - blockH) / 2;
            return (
              <g key={node.id}>
                <rect
                  x={node.x}
                  y={node.y}
                  width={NODE_W}
                  height={NODE_H}
                  rx={7}
                  style={{
                    fill: "var(--surface)",
                    stroke: "var(--line-strong)",
                  }}
                  strokeWidth={1}
                />
                {labelLines.map((line, i) => (
                  <text
                    key={`l${i}`}
                    x={node.x + NODE_W / 2}
                    y={top + 12 + i * 16}
                    textAnchor="middle"
                    fontSize={LABEL_SIZE}
                    fontWeight={600}
                    style={{ fill: "var(--ink)" }}
                  >
                    {line}
                  </text>
                ))}
                {detailLines.map((line, i) => (
                  <text
                    key={`d${i}`}
                    x={node.x + NODE_W / 2}
                    y={top + labelLines.length * 16 + 11 + i * 14}
                    textAnchor="middle"
                    fontSize={DETAIL_SIZE}
                    style={{ fill: "var(--ink-muted)" }}
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}

          {placedLabels.map((l) => (
            <g key={`${l.key}-label`}>
              <rect
                x={l.x - l.w / 2}
                y={l.y}
                width={l.w}
                height={l.h}
                rx={4}
                style={{ fill: "var(--surface)", stroke: "var(--line)" }}
              />
              {l.lines.map((line, i) => (
                <text
                  key={i}
                  x={l.x}
                  y={l.y + 12.5 + i * 12}
                  textAnchor="middle"
                  fontSize={EDGE_LABEL_SIZE}
                  style={{ fill: "var(--ink-muted)" }}
                >
                  {line}
                </text>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="mt-3 flex flex-col gap-2 text-sm text-ink-muted sm:flex-row sm:items-start sm:justify-between">
        <span className="max-w-3xl">{diagram.caption}</span>
        <span className="label-mono shrink-0 lg:hidden">
          Scroll sideways to see the full diagram
        </span>
      </figcaption>
      <details className="mt-3 text-sm text-ink-muted">
        <summary className="cursor-pointer text-ink hover:text-accent">
          Text description of this diagram
        </summary>
        <div className="mt-3 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="label-mono mb-2">Components</p>
            <ul className="space-y-1">
              {diagram.lanes.map((lane) => (
                <li key={lane.id}>
                  <span className="text-ink">{lane.label}:</span>{" "}
                  {lane.nodes
                    .map((n) =>
                      n.detail ? `${n.label} (${n.detail})` : n.label,
                    )
                    .join(", ")}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label-mono mb-2">Connections</p>
            <ul className="space-y-1">
              {diagram.edges.map((e, i) => (
                <li key={i}>
                  {nameOf(e.from)} → {nameOf(e.to)}
                  {e.label ? (
                    <span className="text-ink-subtle"> — {e.label}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </figure>
  );
}
