const bricks = [
  { x: 24, y: 24, fill: "#7BC8D9" },
  { x: 24, y: 88, fill: "#FFFFFF" },
  { x: 24, y: 152, fill: "#7BC8D9" },
  { x: 88, y: 152, fill: "#B7E1EA" },
  { x: 152, y: 152, fill: "#7BC8D9" },
];

export function BrickIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 232 232" aria-hidden="true" className={className}>
      {bricks.map((brick) => (
        <rect key={`shadow-${brick.x}-${brick.y}`} x={brick.x + 8} y={brick.y + 8} width="56" height="56" rx="8" fill="#18181B" />
      ))}
      {bricks.map((brick) => (
        <g key={`${brick.x}-${brick.y}`}>
          <rect x={brick.x} y={brick.y} width="56" height="56" rx="8" fill={brick.fill} stroke="#18181B" strokeWidth="4" />
          <circle cx={brick.x + 18} cy={brick.y + 18} r="5" fill="#18181B" />
        </g>
      ))}
    </svg>
  );
}
