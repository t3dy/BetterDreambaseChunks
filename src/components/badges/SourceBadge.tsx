import styles from './SourceBadge.module.css';

const SOURCE_COLORS: Record<string, string> = {
  chatgpt: 'var(--src-chatgpt)',
  claude: 'var(--src-claude)',
  'llm-html': 'var(--src-llm-html)',
  'llm-pdf': 'var(--src-llm-pdf)',
  sms: 'var(--src-sms)',
  twitter: 'var(--src-twitter)',
  facebook: 'var(--src-facebook)',
};

function normalizeSource(source: string): string {
  return source.toLowerCase().replace(/[_\s]/g, '-');
}

interface SourceBadgeProps {
  source: string;
}

export default function SourceBadge({ source }: SourceBadgeProps) {
  const color = SOURCE_COLORS[normalizeSource(source)] || 'var(--text-tertiary)';
  return (
    <span
      className={styles.badge}
      style={{
        color,
        backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`,
      }}
    >
      {source}
    </span>
  );
}
