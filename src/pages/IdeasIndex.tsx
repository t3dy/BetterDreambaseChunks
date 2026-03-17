import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataProvider';
import FilterSidebar from '../components/shared/FilterSidebar';
import ScoreBadge from '../components/badges/ScoreBadge';
import CategoryBadge from '../components/badges/CategoryBadge';
import MaturityBadge from '../components/badges/MaturityBadge';
import SourceBadge from '../components/badges/SourceBadge';
import ScoreBar from '../components/shared/ScoreBar';
import type { FilterState, Idea } from '../types';
import styles from './IdeasIndex.module.css';

function getUnique(ideas: Idea[], field: keyof Idea): string[] {
  return [...new Set(ideas.map((i) => String(i[field])))].sort();
}

interface IdeasIndexProps {
  preFilterCategories?: Set<string>;
  title?: string;
}

export default function IdeasIndex({ preFilterCategories, title }: IdeasIndexProps = {}) {
  const { ideas } = useData();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const maxScore = useMemo(
    () => Math.ceil(Math.max(...ideas.map((i) => i.top_score), 60)),
    [ideas]
  );

  const [filter, setFilter] = useState<FilterState>({
    categories: preFilterCategories || new Set(),
    maturities: new Set(),
    sources: new Set(),
    scoreRange: [0, maxScore],
    searchQuery: '',
    sortBy: 'score',
    sortDirection: 'desc',
    methods: new Set(),
  });

  const categories = useMemo(() => getUnique(ideas, 'category'), [ideas]);
  const maturities = useMemo(() => getUnique(ideas, 'maturity'), [ideas]);
  const sources = useMemo(() => getUnique(ideas, 'source_name'), [ideas]);
  const methods = useMemo(() => getUnique(ideas, 'method'), [ideas]);

  const filtered = useMemo(() => {
    let result = ideas.filter((idea) => {
      if (filter.categories.size > 0 && !filter.categories.has(idea.category))
        return false;
      if (filter.maturities.size > 0 && !filter.maturities.has(idea.maturity))
        return false;
      if (filter.sources.size > 0 && !filter.sources.has(idea.source_name))
        return false;
      if (filter.methods.size > 0 && !filter.methods.has(idea.method))
        return false;
      if (
        idea.top_score < filter.scoreRange[0] ||
        idea.top_score > filter.scoreRange[1]
      )
        return false;
      if (
        filter.searchQuery &&
        !idea.name.toLowerCase().includes(filter.searchQuery.toLowerCase()) &&
        !idea.description.toLowerCase().includes(filter.searchQuery.toLowerCase())
      )
        return false;
      return true;
    });

    result.sort((a, b) => {
      const dir = filter.sortDirection === 'asc' ? 1 : -1;
      switch (filter.sortBy) {
        case 'name':
          return dir * a.name.localeCompare(b.name);
        case 'maturity':
          return dir * a.maturity.localeCompare(b.maturity);
        default:
          return dir * (a.top_score - b.top_score);
      }
    });

    return result;
  }, [ideas, filter]);

  const handleFilterChange = (update: Partial<FilterState>) => {
    setFilter((prev) => ({ ...prev, ...update }));
  };

  return (
    <div className={styles.layout}>
      <FilterSidebar
        categories={categories}
        maturities={maturities}
        sources={sources}
        methods={methods}
        filter={filter}
        onChange={handleFilterChange}
        maxScore={maxScore}
      />
      <div className={styles.content}>
        {title && <h1 className={styles.pageTitle}>{title}</h1>}
        <div className={styles.toolbar}>
          <span className={styles.count}>
            {filtered.length} of {ideas.length} ideas
          </span>
          <div className={styles.sortGroup}>
            <label className={styles.sortLabel}>Sort:</label>
            <select
              className={styles.sortSelect}
              value={filter.sortBy}
              onChange={(e) => handleFilterChange({ sortBy: e.target.value })}
            >
              <option value="score">Score</option>
              <option value="name">Name</option>
              <option value="maturity">Maturity</option>
            </select>
            <button
              className={styles.sortDir}
              onClick={() =>
                handleFilterChange({
                  sortDirection:
                    filter.sortDirection === 'asc' ? 'desc' : 'asc',
                })
              }
              title="Toggle sort direction"
            >
              {filter.sortDirection === 'asc' ? '\u2191' : '\u2193'}
            </button>
          </div>
        </div>

        <div className={styles.grid}>
          {filtered.map((idea) => {
            const expanded = expandedId === idea.id;
            return (
              <article
                key={idea.id}
                className={`${styles.card} ${expanded ? styles.cardExpanded : ''}`}
                onClick={() => setExpandedId(expanded ? null : idea.id)}
              >
                <div className={styles.cardHeader}>
                  <ScoreBadge score={idea.top_score} />
                  <div className={styles.cardTitle}>
                    <h3 className={styles.name}>{idea.name}</h3>
                    <div className={styles.badges}>
                      <CategoryBadge category={idea.category} />
                      <MaturityBadge maturity={idea.maturity} />
                      <SourceBadge source={idea.source_name} />
                    </div>
                  </div>
                </div>

                <p className={`${styles.desc} ${expanded ? '' : styles.descClamped}`}>
                  {idea.description}
                </p>

                {expanded && (
                  <div className={styles.expanded}>
                    {idea.key_features && (
                      <div className={styles.features}>
                        <h4 className={styles.featuresLabel}>Key Features</h4>
                        <div className={styles.featurePills}>
                          {idea.key_features
                            .split(',')
                            .map((f) => f.trim())
                            .filter(Boolean)
                            .map((f, i) => (
                              <span key={i} className={styles.featurePill}>
                                {f}
                              </span>
                            ))}
                        </div>
                      </div>
                    )}

                    <div className={styles.scoreBarWrap}>
                      <ScoreBar
                        game={idea.score_components.game}
                        dh={idea.score_components.dh}
                        novelty={idea.score_components.novelty}
                        density={idea.score_components.density}
                        creative={idea.score_components.creative}
                      />
                    </div>

                    <Link
                      to={`/ideas/${idea.id}`}
                      className={styles.viewLink}
                      onClick={(e) => e.stopPropagation()}
                    >
                      View Evidence &rarr;
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className={styles.empty}>
            No ideas match the current filters.
          </div>
        )}
      </div>
    </div>
  );
}
