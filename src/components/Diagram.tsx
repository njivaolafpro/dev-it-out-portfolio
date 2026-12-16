import type { Diagram as DiagramData, NodeKind } from '@/content/projects';

const WIDTH = 980;
const HEIGHT = 440;
const NODE_W = 180;
const NODE_H = 66;

type Point = { x: number; y: number };
type Node = DiagramData['nodes'][number];

/** Edge between two boxes: leaves from the side facing the target, as a smooth S curve. */
function edgePath(a: Node, b: Node) {
  const dx = b.x - a.x;
  let start: Point;
  let end: Point;
  let c1: Point;
  let c2: Point;
  if (Math.abs(dx) >= 150) {
    const dir = Math.sign(dx);
    start = { x: a.x + (dir * NODE_W) / 2, y: a.y };
    end = { x: b.x - (dir * NODE_W) / 2, y: b.y };
    const mid = start.x + (end.x - start.x) / 2;
    c1 = { x: mid, y: start.y };
    c2 = { x: mid, y: end.y };
  } else {
    const dir = Math.sign(b.y - a.y) || 1;
    start = { x: a.x, y: a.y + (dir * NODE_H) / 2 };
    end = { x: b.x, y: b.y - (dir * NODE_H) / 2 };
    const mid = start.y + (end.y - start.y) / 2;
    c1 = { x: start.x, y: mid };
    c2 = { x: end.x, y: mid };
  }
  const d = `M${start.x} ${start.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`;
  const middle = {
    x: (start.x + 3 * c1.x + 3 * c2.x + end.x) / 8,
    y: (start.y + 3 * c1.y + 3 * c2.y + end.y) / 8,
  };
  return { d, middle };
}

const legendKinds: NodeKind[] = ['service', 'external', 'data', 'app'];

export function Diagram({
  diagram,
  legend,
  hint,
}: {
  diagram: DiagramData;
  legend: Record<NodeKind, string>;
  hint: string;
}) {
  const nodes = new Map(diagram.nodes.map((node) => [node.id, node]));
  const prefix = `d-${diagram.id}`;

  return (
    <figure className="diagram" id={diagram.id === 'flux' ? undefined : diagram.id}>
      <figcaption className="diagram-head">
        <h3>{diagram.title}</h3>
        <span>{hint}</span>
      </figcaption>
      <div className="diagram-scroll">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${diagram.title}. ${diagram.caption}`}
          className="diagram-svg"
        >
          <defs>
            <linearGradient id={`${prefix}-service`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3a2c18" />
              <stop offset="1" stopColor="#1c150c" />
            </linearGradient>
            <radialGradient id={`${prefix}-glow`}>
              <stop offset="0" stopColor="#f0dcb6" />
              <stop offset="1" stopColor="#d3ac72" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g className="diagram-grid" aria-hidden="true">
            {Array.from({ length: 12 }, (_, col) =>
              Array.from({ length: 6 }, (_, row) => (
                <circle key={`${col}-${row}`} cx={45 + col * 81} cy={40 + row * 72} r="1.2" />
              )),
            )}
          </g>

          {diagram.edges.map((edge, index) => {
            const from = nodes.get(edge.from);
            const to = nodes.get(edge.to);
            if (!from || !to) return null;
            const { d, middle } = edgePath(from, to);
            const labelWidth = edge.label ? edge.label.length * 6.6 + 16 : 0;
            return (
              <g key={`${edge.from}-${edge.to}`} className="edge" style={{ '--i': index } as React.CSSProperties}>
                <path d={d} className="edge-base" />
                <path d={d} className="edge-flow" pathLength={100} />
                <g className="packet" aria-hidden="true">
                  <circle r="9" fill={`url(#${prefix}-glow)`} opacity=".55">
                    <animateMotion dur="2.8s" repeatCount="indefinite" begin={`${index * 0.4}s`} path={d} />
                  </circle>
                  <circle r="3.4" className="packet-core">
                    <animateMotion dur="2.8s" repeatCount="indefinite" begin={`${index * 0.4}s`} path={d} />
                  </circle>
                </g>
                {edge.label ? (
                  <g className="edge-label" transform={`translate(${middle.x} ${middle.y})`}>
                    <rect x={-labelWidth / 2} y="-11" width={labelWidth} height="22" rx="11" />
                    <text textAnchor="middle" dy="4">
                      {edge.label}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}

          {diagram.nodes.map((node, index) => (
            <g
              key={node.id}
              className={`node node-${node.kind}`}
              transform={`translate(${node.x - NODE_W / 2} ${node.y - NODE_H / 2})`}
              style={{ '--i': index } as React.CSSProperties}
            >
              <g className="node-inner">
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx="12"
                  fill={node.kind === 'service' ? `url(#${prefix}-service)` : undefined}
                />
                <circle cx="16" cy="18" r="4" className="node-dot" />
                <text x="28" y="23" className="node-label">
                  {node.label}
                </text>
                {node.sub ? (
                  <text x="16" y="47" className="node-sub">
                    {node.sub}
                  </text>
                ) : null}
              </g>
            </g>
          ))}
        </svg>
      </div>
      <p className="diagram-caption">{diagram.caption}</p>
      <ul className="diagram-legend" aria-hidden="true">
        {legendKinds.map((kind) => (
          <li key={kind} className={`legend-${kind}`}>
            <i />
            {legend[kind]}
          </li>
        ))}
      </ul>
    </figure>
  );
}
