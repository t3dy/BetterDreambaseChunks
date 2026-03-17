import styles from './MaturityBadge.module.css';

const MATURITY_COLORS: Record<string, string> = {
  sketch: 'var(--mat-sketch)',
  design: 'var(--mat-design)',
  prototype: 'var(--mat-prototype)',
  built: 'var(--mat-built)',
};

interface MaturityBadgeProps {
  maturity: string;
}

export default function MaturityBadge({ maturity }: MaturityBadgeProps) {
  const color = MATURITY_COLORS[maturity.toLowerCase()] || 'var(--mat-sketch)';
  return (
    <span
      className={styles.badge}
      style={{
        color,
        borderColor: color,
        backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
      }}
    >
      {maturity}
    </span>
  );
}
