import styles from './ScoreBadge.module.css';

function getScoreClass(score: number): string {
  if (score >= 40) return styles.peak;
  if (score >= 30) return styles.high;
  if (score >= 20) return styles.mid;
  if (score >= 10) return styles.low;
  return styles.floor;
}

interface ScoreBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function ScoreBadge({ score, size = 'md' }: ScoreBadgeProps) {
  return (
    <span
      className={`${styles.badge} ${getScoreClass(score)} ${styles[size]}`}
      title={`Composite score: ${score.toFixed(1)}`}
    >
      {score.toFixed(0)}
    </span>
  );
}
