import { useState } from 'react';
import styles from './ScoreBar.module.css';

interface ScoreBarProps {
  game: number;
  dh: number;
  novelty: number;
  density: number;
  creative: number;
}

const COMPONENTS = [
  { key: 'game', label: 'Game', color: 'var(--comp-game)' },
  { key: 'dh', label: 'DH', color: 'var(--comp-dh)' },
  { key: 'novelty', label: 'Novelty', color: 'var(--comp-novelty)' },
  { key: 'density', label: 'Density', color: 'var(--comp-density)' },
  { key: 'creative', label: 'Creative', color: 'var(--comp-creative)' },
] as const;

export default function ScoreBar({ game, dh, novelty, density, creative }: ScoreBarProps) {
  const values: Record<string, number> = { game, dh, novelty, density, creative };
  const total = game + dh + novelty + density + creative;
  const [tooltip, setTooltip] = useState<string | null>(null);

  if (total === 0) {
    return <div className={styles.bar}><div className={styles.empty} /></div>;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.bar}>
        {COMPONENTS.map(({ key, label, color }) => {
          const val = values[key];
          if (val <= 0) return null;
          const pct = (val / total) * 100;
          return (
            <div
              key={key}
              className={styles.segment}
              style={{ width: `${pct}%`, backgroundColor: color }}
              onMouseEnter={() => setTooltip(`${label}: ${val.toFixed(1)}`)}
              onMouseLeave={() => setTooltip(null)}
            />
          );
        })}
      </div>
      {tooltip && <div className={styles.tooltip}>{tooltip}</div>}
    </div>
  );
}
