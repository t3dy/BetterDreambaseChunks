import { type ChangeEvent } from 'react';
import type { FilterState } from '../../types';
import styles from './FilterSidebar.module.css';

interface FilterSidebarProps {
  categories: string[];
  maturities: string[];
  sources: string[];
  methods?: string[];
  filter: FilterState;
  onChange: (update: Partial<FilterState>) => void;
  maxScore?: number;
}

export default function FilterSidebar({
  categories,
  maturities,
  sources,
  methods,
  filter,
  onChange,
  maxScore = 60,
}: FilterSidebarProps) {
  const toggleSet = (
    set: Set<string>,
    value: string,
    field: keyof FilterState
  ) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    onChange({ [field]: next });
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.section}>
        <input
          type="text"
          className={styles.search}
          placeholder="Search..."
          value={filter.searchQuery}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            onChange({ searchQuery: e.target.value })
          }
        />
      </div>

      <div className={styles.section}>
        <h4 className={styles.heading}>Score Range</h4>
        <div className={styles.rangeDisplay}>
          <span className={styles.rangeVal}>{filter.scoreRange[0]}</span>
          <span className={styles.rangeSep}>&ndash;</span>
          <span className={styles.rangeVal}>{filter.scoreRange[1]}</span>
        </div>
        <input
          type="range"
          className={styles.slider}
          min={0}
          max={maxScore}
          value={filter.scoreRange[0]}
          onChange={(e) =>
            onChange({
              scoreRange: [
                Math.min(Number(e.target.value), filter.scoreRange[1]),
                filter.scoreRange[1],
              ],
            })
          }
        />
        <input
          type="range"
          className={styles.slider}
          min={0}
          max={maxScore}
          value={filter.scoreRange[1]}
          onChange={(e) =>
            onChange({
              scoreRange: [
                filter.scoreRange[0],
                Math.max(Number(e.target.value), filter.scoreRange[0]),
              ],
            })
          }
        />
      </div>

      <div className={styles.section}>
        <h4 className={styles.heading}>Category</h4>
        {categories.map((cat) => (
          <label key={cat} className={styles.checkLabel}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={filter.categories.has(cat)}
              onChange={() => toggleSet(filter.categories, cat, 'categories')}
            />
            <span className={styles.checkText}>{cat}</span>
          </label>
        ))}
      </div>

      <div className={styles.section}>
        <h4 className={styles.heading}>Maturity</h4>
        {maturities.map((mat) => (
          <label key={mat} className={styles.checkLabel}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={filter.maturities.has(mat)}
              onChange={() => toggleSet(filter.maturities, mat, 'maturities')}
            />
            <span className={styles.checkText}>{mat}</span>
          </label>
        ))}
      </div>

      <div className={styles.section}>
        <h4 className={styles.heading}>Source</h4>
        {sources.map((src) => (
          <label key={src} className={styles.checkLabel}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={filter.sources.has(src)}
              onChange={() => toggleSet(filter.sources, src, 'sources')}
            />
            <span className={styles.checkText}>{src}</span>
          </label>
        ))}
      </div>

      {methods && methods.length > 0 && (
        <div className={styles.section}>
          <h4 className={styles.heading}>Method</h4>
          {methods.map((m) => (
            <label key={m} className={styles.checkLabel}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={filter.methods.has(m)}
                onChange={() => toggleSet(filter.methods, m, 'methods')}
              />
              <span className={styles.checkText}>{m}</span>
            </label>
          ))}
        </div>
      )}

      <button
        className={styles.clearBtn}
        onClick={() =>
          onChange({
            categories: new Set<string>(),
            maturities: new Set<string>(),
            sources: new Set<string>(),
            methods: new Set<string>(),
            scoreRange: [0, maxScore],
            searchQuery: '',
          })
        }
      >
        Clear Filters
      </button>
    </aside>
  );
}
