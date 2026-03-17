import { useData } from '../context/DataProvider';
import styles from './PipelineView.module.css';

export default function PipelineView() {
  const { scores, segments, ideas, bundles } = useData();

  if (!scores) {
    return <div className={styles.empty}>No pipeline data available.</div>;
  }

  const { classification, distribution, component_means, source_distribution } =
    scores;

  const classEntries = Object.entries(classification).sort(
    ([, a], [, b]) => b - a
  );
  const classMax = Math.max(...classEntries.map(([, v]) => v), 1);

  const buckets = distribution.buckets;
  const bucketMax = Math.max(...buckets.map((b) => b.count), 1);

  const allSourceMax = Math.max(
    ...source_distribution.all.map((s) => s.count),
    1
  );

  const statCards = [
    { label: 'Total Segments', value: scores.total_segments },
    { label: 'Scored Segments', value: scores.scored_segments },
    { label: 'Ideas Extracted', value: ideas.length },
    { label: 'Bundles Created', value: bundles.length },
    { label: 'Segments', value: segments.length },
  ];

  return (
    <div className={styles.page}>
      <h2 className={styles.title}>Pipeline Statistics</h2>

      <div className={styles.statCards}>
        {statCards.map((s, i) => (
          <div key={i} className={styles.statCard}>
            <div className={styles.statValue}>{s.value.toLocaleString()}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.grid}>
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Classification Breakdown</h3>
          <div className={styles.bars}>
            {classEntries.map(([label, count]) => (
              <div key={label} className={styles.barRow}>
                <span className={styles.barLabel}>{label}</span>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ width: `${(count / classMax) * 100}%` }}
                  />
                </div>
                <span className={styles.barValue}>{count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Score Distribution</h3>
          <div className={styles.histogram}>
            {buckets.map((b, i) => (
              <div key={i} className={styles.histCol}>
                <div
                  className={styles.histBar}
                  style={{ height: `${(b.count / bucketMax) * 100}%` }}
                  title={`${b.min}-${b.max}: ${b.count}`}
                />
                <span className={styles.histLabel}>
                  {b.min}-{b.max}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Source Distribution</h3>
          <div className={styles.bars}>
            {source_distribution.all.map((s) => {
              const above = source_distribution.above_20.find(
                (a) => a.source === s.source
              );
              return (
                <div key={s.source} className={styles.barRow}>
                  <span className={styles.barLabel}>{s.source}</span>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{ width: `${(s.count / allSourceMax) * 100}%` }}
                    />
                    {above && (
                      <div
                        className={styles.barFillOverlay}
                        style={{
                          width: `${(above.count / allSourceMax) * 100}%`,
                        }}
                      />
                    )}
                  </div>
                  <span className={styles.barValue}>
                    {s.count}
                    {above ? ` / ${above.count}` : ''}
                  </span>
                </div>
              );
            })}
          </div>
          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ background: 'var(--accent-amber)' }}
              />
              All
            </span>
            <span className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ background: 'var(--accent-cyan)' }}
              />
              Above 20
            </span>
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Component Means</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Component</th>
                <th>All</th>
                <th>Above 20</th>
              </tr>
            </thead>
            <tbody>
              {(
                ['game', 'dh', 'novelty', 'density'] as Array<
                  keyof typeof component_means.all
                >
              ).map((key) => (
                <tr key={key}>
                  <td className={styles.compName}>{key}</td>
                  <td>{component_means.all[key].toFixed(2)}</td>
                  <td>{component_means.above_20[key].toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
