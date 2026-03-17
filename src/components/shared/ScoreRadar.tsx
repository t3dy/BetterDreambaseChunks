import styles from './ScoreRadar.module.css';

interface ScoreRadarProps {
  game: number;
  dh: number;
  novelty: number;
  density: number;
  creative: number;
  size?: number;
}

const LABELS = ['Game', 'DH', 'Novelty', 'Density', 'Creative'];
const MAX_VAL = 15;

function polarToCart(angle: number, radius: number, cx: number, cy: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

export default function ScoreRadar({
  game, dh, novelty, density, creative, size = 180,
}: ScoreRadarProps) {
  const values = [game, dh, novelty, density, creative];
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.38;
  const angleStep = 360 / 5;

  const rings = [0.25, 0.5, 0.75, 1];

  const dataPoints = values.map((v, i) => {
    const ratio = Math.min(v / MAX_VAL, 1);
    return polarToCart(i * angleStep, ratio * maxR, cx, cy);
  });

  const dataPath =
    dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={styles.radar}
      width={size}
      height={size}
    >
      {/* Grid rings */}
      {rings.map((r) => {
        const pts = Array.from({ length: 5 }, (_, i) =>
          polarToCart(i * angleStep, r * maxR, cx, cy)
        );
        const path =
          pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';
        return (
          <path
            key={r}
            d={path}
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="0.5"
          />
        );
      })}

      {/* Axes */}
      {Array.from({ length: 5 }, (_, i) => {
        const p = polarToCart(i * angleStep, maxR, cx, cy);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke="var(--border-subtle)"
            strokeWidth="0.5"
          />
        );
      })}

      {/* Data polygon */}
      <path
        d={dataPath}
        fill="var(--accent-amber)"
        fillOpacity={0.2}
        stroke="var(--accent-amber)"
        strokeWidth="1.5"
      />

      {/* Data points */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill="var(--accent-amber)" />
      ))}

      {/* Labels */}
      {Array.from({ length: 5 }, (_, i) => {
        const p = polarToCart(i * angleStep, maxR + 16, cx, cy);
        return (
          <text
            key={i}
            x={p.x}
            y={p.y}
            textAnchor="middle"
            dominantBaseline="central"
            className={styles.label}
          >
            {LABELS[i]}
          </text>
        );
      })}
    </svg>
  );
}
