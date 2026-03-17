import styles from './CategoryBadge.module.css';

const CATEGORY_COLORS: Record<string, string> = {
  game: 'var(--cat-game)',
  app: 'var(--cat-app)',
  educational: 'var(--cat-educational)',
};

interface CategoryBadgeProps {
  category: string;
}

export default function CategoryBadge({ category }: CategoryBadgeProps) {
  const color = CATEGORY_COLORS[category.toLowerCase()] || 'var(--cat-other)';
  return (
    <span
      className={styles.badge}
      style={{
        color,
        borderColor: color,
        backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
      }}
    >
      {category}
    </span>
  );
}
