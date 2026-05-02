// Layered jobsite background with subtle parallax drift, crane hook
// sway, and a hazy sun. Ports the iPad ConstructionSceneView in CSS+SVG.

const BUILDINGS = [
  { x: 0.02, w: 0.06, h: 0.55 },
  { x: 0.09, w: 0.04, h: 0.7 },
  { x: 0.14, w: 0.07, h: 0.5 },
  { x: 0.22, w: 0.05, h: 0.8 },
  { x: 0.28, w: 0.08, h: 0.45 },
  { x: 0.37, w: 0.04, h: 0.9 },
  { x: 0.42, w: 0.06, h: 0.6 },
  { x: 0.5, w: 0.05, h: 0.75 },
  { x: 0.56, w: 0.07, h: 0.5 },
  { x: 0.64, w: 0.04, h: 0.65 },
  { x: 0.69, w: 0.06, h: 0.85 },
  { x: 0.76, w: 0.05, h: 0.55 },
  { x: 0.82, w: 0.07, h: 0.7 },
  { x: 0.9, w: 0.04, h: 0.6 },
  { x: 0.95, w: 0.05, h: 0.5 },
];

function buildingPath(width, height) {
  // Build a single SVG path for the cityline silhouette.
  let d = `M0 ${height}`;
  for (const b of BUILDINGS) {
    const bx = b.x * width;
    const bw = b.w * width;
    const bh = b.h * height;
    d += ` L${bx} ${height} L${bx} ${height - bh} L${bx + bw} ${height - bh} L${bx + bw} ${height}`;
  }
  d += ` L${width} ${height} Z`;
  return d;
}

function Crane({ left, top, width, height, hookClass }) {
  // Crane drawn as inline SVG so we can use clean shapes.
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      style={{ position: 'absolute', left, top, pointerEvents: 'none', overflow: 'visible' }}
    >
      <g fill="#3a3d44" opacity="0.55">
        <rect x={width * 0.35} y="0" width="6" height={height} />
        <rect x={width * 0.35} y="4" width={width * 0.65} height="5" />
        <rect x="0" y="4" width={width * 0.35} height="5" />
        <rect x="2" y="10" width="14" height="10" />
        <line
          x1={width * 0.35 + width * 0.58}
          y1="9"
          x2={width * 0.35 + width * 0.58}
          y2={height * 0.35}
          stroke="#3a3d44"
          strokeWidth="2"
        />
        <g className={hookClass}>
          <rect
            x={width * 0.35 + width * 0.58 - 4}
            y={height * 0.35}
            width="8"
            height="6"
          />
        </g>
        <line
          x1={width * 0.35 - 20}
          y1={height}
          x2={width * 0.35 + 3}
          y2={height * 0.75}
          stroke="#3a3d44"
          strokeWidth="3"
        />
        <line
          x1={width * 0.35 + 9 + 20}
          y1={height}
          x2={width * 0.35 + 6}
          y2={height * 0.75}
          stroke="#3a3d44"
          strokeWidth="3"
        />
      </g>
    </svg>
  );
}

export default function Scene() {
  return (
    <div className="scene" aria-hidden>
      {/* Sky */}
      <div className="scene-sky" />

      {/* Sun */}
      <div className="scene-sun" />

      {/* Cityline */}
      <svg
        className="scene-cityline"
        viewBox="0 0 1000 220"
        preserveAspectRatio="none"
      >
        <path d={buildingPath(1000, 220)} fill="#000" opacity="0.22" />
      </svg>

      {/* Cranes — two layers parallax via CSS */}
      <div className="scene-crane scene-crane-large">
        <Crane left={0} top={0} width={140} height={420} hookClass="crane-hook-sway" />
      </div>
      <div className="scene-crane scene-crane-small">
        <Crane left={0} top={0} width={90} height={300} hookClass="crane-hook-sway-rev" />
      </div>

      {/* Ground */}
      <div className="scene-ground">
        <div className="scene-ground-strip" />
        <div className="scene-tire-tracks" />
      </div>

      {/* Caution tape just above ground */}
      <div className="scene-caution-tape" />
    </div>
  );
}
