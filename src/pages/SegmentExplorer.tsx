import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataProvider';
import FilterSidebar from '../components/shared/FilterSidebar';
import ScoreBadge from '../components/badges/ScoreBadge';
import SourceBadge from '../components/badges/SourceBadge';
import ScoreBar from '../components/shared/ScoreBar';
import type { FilterState, Segment } from '../types';
import styles from './SegmentExplorer.module.css';

export default function SegmentExplorer() {
  const { segments, ideasMap } = useData();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const maxScore = useMemo(
    () => Math.ceil(Math.max(...segments.map((s) => s.composite_score), 60)),
    [segments]
  );

  const [filter, setFilter] = useState<FilterState>({
    categories: new Set(),
    maturities: new Set(),
    sources: new Set(),
    scoreRange: [0, maxScore],
    searchQuery: '',
    sortBy: 'score',
    sortDirection: 'desc',
    methods: new Set(),
  });

  const sources = useMemo(
    () => [...new Set(segments.map((s) => s.source_name))].sort(),
    [segments]
  );

  const filtered = useMemo(() => {
    let result = segments.filter((seg: Segment) => {
      if (filter.sources.size > 0 && !filter.sources.has(seg.source_name))
        return false;
      if (
        seg.composite_score < filter.scoreRange[0] ||
        seg.composite_score > filter.scoreRange[1]
      )
        return false;
      if (
        filter.searchQuery &&
        !seg.conversation_title
          .toLowerCase()
          .includes(filter.searchQuery.toLowerCase()) &&
        !seg.text_preview
          .toLowerCase()
          .includes(filter.searchQuery.toLowerCase())
      )
        return false;
      return true;
    });

    result.sort((a, b) => {
      const dir = filter.sortDirection === 'asc' ? 1 : -1;
      return dir * (a.composite_score - b.composite_score);
    });

    return result;
  }, [segments, filter]);

  return (
    <div className={styles.layout}>
      <FilterSidebar
        categories={[]}
        maturities={[]}
        sources={sources}
        filter={filter}
        onChange={(update) => setFilter((prev) => ({ ...prev, ...update }))}
        maxScore={maxScore}
      />
      <div className={styles.content}>
        <div className={styles.toolbar}>
          <span className={styles.count}>
            {filtered.length} of {segments.length} segments
          </span>
        </div>

        <div className={styles.list}>
          {filtered.map((seg) => {
            const expanded = expandedId === seg.id;
            return (
              <div
                key={seg.id}
                className={`${styles.row} ${expanded ? styles.rowExpanded : ''}`}
                onClick={() => setExpandedId(expanded ? null : seg.id)}
              >
                <div className={styles.rowHeader}>
                  <ScoreBadge score={seg.composite_score} size="sm" />
                  <span className={styles.convTitle}>
                    {seg.conversation_title}
                  </span>
                  <SourceBadge source={seg.source_name} />
                  <span className={styles.charCount}>
                    {seg.char_count.toLocaleString()} chars
                  </span>
                </div>
                <p className={`${styles.preview} ${expanded ? '' : styles.previewClamped}`}>
                  {seg.text_preview}
                </p>

                {expanded && (
                  <div className={styles.expandedContent}>
                    <div className={styles.barWrap}>
                      <ScoreBar
                        game={seg.game_score}
                        dh={seg.dh_score}
                        novelty={seg.novelty_score}
                        density={seg.density_score}
                        creative={0}
                      />
                    </div>

                    {seg.term_hits && (
                      <div className={styles.termHits}>
                        <span className={styles.termLabel}>Term hits: </span>
                        {seg.term_hits}
                      </div>
                    )}

                    {seg.idea_ids.length > 0 && (
                      <div className={styles.ideaChips}>
                        {seg.idea_ids.map((iid) => {
                          const idea = ideasMap.get(iid);
                          if (!idea) return null;
                          return (
                            <Link
                              key={iid}
                              to={`/ideas/${iid}`}
                              className={styles.ideaChip}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {idea.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    <Link
                      to={`/conversation/${seg.conversation_id}`}
                      className={styles.convLink}
                      onClick={(e) => e.stopPropagation()}
                    >
                      View Conversation &rarr;
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className={styles.empty}>No segments match filters.</div>
        )}
      </div>
    </div>
  );
}
