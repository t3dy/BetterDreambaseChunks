import { Link } from 'react-router-dom';
import { useData } from '../context/DataProvider';
import ScoreBadge from '../components/badges/ScoreBadge';
import SourceBadge from '../components/badges/SourceBadge';
import styles from './BundleView.module.css';

export default function BundleView() {
  const { bundles, bundlesExport, scores } = useData();

  const config = bundlesExport?.pipeline_config;
  const totalSegments = scores?.total_segments ?? 0;
  const scoredSegments = scores?.scored_segments ?? 0;
  const aboveThreshold = config
    ? config.total_segments_queried
    : 0;
  const afterDedup = config ? config.after_dedup : 0;
  const convBundled = config ? config.conversations_bundled : 0;
  const totalIdeas = bundles.reduce((s, b) => s + b.ideas_extracted, 0);

  const funnelSteps = [
    { label: 'Total Segments', value: totalSegments },
    { label: 'Scored', value: scoredSegments },
    { label: 'Above Threshold', value: aboveThreshold },
    { label: 'After Dedup', value: afterDedup },
    { label: 'Conversations Bundled', value: convBundled },
    { label: 'Ideas Extracted', value: totalIdeas },
  ];

  const maxVal = Math.max(...funnelSteps.map((s) => s.value), 1);

  return (
    <div className={styles.page}>
      <h2 className={styles.title}>Pipeline Funnel</h2>

      <div className={styles.funnel}>
        {funnelSteps.map((step, i) => (
          <div key={i} className={styles.funnelStep}>
            <div className={styles.funnelLabel}>{step.label}</div>
            <div className={styles.funnelBarOuter}>
              <div
                className={styles.funnelBarInner}
                style={{
                  width: `${Math.max((step.value / maxVal) * 100, 2)}%`,
                }}
              />
            </div>
            <div className={styles.funnelValue}>{step.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      <h2 className={styles.title}>Bundles ({bundles.length})</h2>

      <div className={styles.grid}>
        {bundles.map((bundle) => (
          <div key={bundle.conv_id} className={styles.card}>
            <div className={styles.cardHeader}>
              <ScoreBadge score={bundle.top_score} size="sm" />
              <Link
                to={`/conversation/${bundle.conv_id}`}
                className={styles.convTitle}
              >
                {bundle.conv_title}
              </Link>
            </div>
            <div className={styles.cardMeta}>
              <SourceBadge source={bundle.source} />
              <span className={styles.metaItem}>
                {bundle.segment_count} segments
              </span>
              <span className={styles.metaItem}>
                {bundle.ideas_extracted} ideas
              </span>
            </div>
            {bundle.idea_names.length > 0 && (
              <div className={styles.ideaNames}>
                {bundle.idea_names.map((name, i) => (
                  <span key={i} className={styles.ideaName}>
                    {name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
