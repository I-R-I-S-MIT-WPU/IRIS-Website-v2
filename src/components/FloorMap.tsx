// Redrawn from the club's rough floor plan and snapped to a grid: positions are right, sizes are approximate.
type Block = [label: string, x: number, y: number, width: number, height: number];

const ROOMS: Block[] = [
  ['VY101', 55, 161, 62, 61],
  ['VY102', 55, 227, 62, 61],
  ['VY103', 55, 345, 62, 61],
  ['VY104', 55, 411, 62, 61],
  ['VY124', 165, 177, 62, 61],
  ['VY123', 232, 243, 62, 61],
  ['VY126', 165, 350, 129, 30],
  ['VY127', 165, 385, 129, 30],
  ['VY128', 165, 420, 129, 30],
  ['VY129', 165, 455, 129, 30],
  ['VY115', 329, 350, 62, 61],
  ['VY114', 329, 416, 62, 61],
  ['VY113', 329, 482, 62, 30],
  ['VY112', 329, 517, 62, 30],
];

const STAIRS: Block[] = [
  ['Stairs', 55, 293, 62, 47],
  ['Stairs', 55, 477, 62, 42],
];

function Blocks({ blocks, className }: { blocks: Block[]; className: string }) {
  return blocks.map(([label, x, y, width, height]) => (
    <g key={`${label}-${y}`}>
      <rect x={x} y={y} width={width} height={height} rx={3} className={className} />
      <text x={x + width / 2} y={y + height / 2}>{label}</text>
    </g>
  ));
}

export default function FloorMap({ className }: { className?: string }) {
  return (
    <svg
      viewBox="40 30 366 658"
      role="img"
      aria-labelledby="floor-map-title floor-map-desc"
      className={`font-sans text-[11px] ${className}`}
      textAnchor="middle"
      dominantBaseline="central"
    >
      <title id="floor-map-title">Floor map showing the IRIS club room</title>
      <desc id="floor-map-desc">
        The IRIS club room is a triangular room against the outer wall, beside VY124 and directly
        above VY123. The lift is at the top left of the floor, and the two staircases are along the
        left side, next to VY102 and VY104.
      </desc>

      <path
        d="M45 36 401 216V682H354L45 530Z"
        className="fill-none stroke-zinc-600"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      <g className="fill-zinc-400">
        <Blocks blocks={ROOMS} className="fill-zinc-900" />
        <path d="M55 53 155 104V156H55Z" className="fill-zinc-800" />
        <text x={100} y={122}>Lift</text>
        <Blocks blocks={STAIRS} className="fill-zinc-800" />
        <text x={196} y={273}>Break out</text>
      </g>

      <path
        d="M233 146 292 237H233Z"
        className="fill-iris-purple stroke-iris-purple"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <text x={251} y={222} className="fill-white font-semibold">IRIS</text>
    </svg>
  );
}
