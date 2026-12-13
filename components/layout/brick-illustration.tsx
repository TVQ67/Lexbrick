import { cn } from "@/lib/utils";

const bricks = [
  { x: 24, y: 24, fill: "fill-main" },
  { x: 24, y: 88, fill: "fill-secondary-background" },
  { x: 24, y: 152, fill: "fill-main" },
  { x: 88, y: 152, fill: "fill-background" },
  { x: 152, y: 152, fill: "fill-main" },
];

export function BrickIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 232 232" aria-hidden="true" className={className}>
      {bricks.map((brick) => (
        <rect
          key={`shadow-${brick.x}-${brick.y}`}
          x={brick.x + 8}
          y={brick.y + 8}
          width="56"
          height="56"
          rx="8"
          className="fill-foreground"
        />
      ))}
      {bricks.map((brick) => (
        <g key={`${brick.x}-${brick.y}`}>
          <rect x={brick.x} y={brick.y} width="56" height="56" rx="8" strokeWidth="4" className={cn(brick.fill, "stroke-foreground")} />
          <circle cx={brick.x + 18} cy={brick.y + 18} r="5" className="fill-foreground" />
        </g>
      ))}
    </svg>
  );
}
