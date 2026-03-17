import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataProvider';
import ScoreBadge from '../components/badges/ScoreBadge';
import CategoryBadge from '../components/badges/CategoryBadge';
import MaturityBadge from '../components/badges/MaturityBadge';
import SourceBadge from '../components/badges/SourceBadge';
import ScoreRadar from '../components/shared/ScoreRadar';
import ScoreBar from '../components/shared/ScoreBar';
import styles from './IdeaDetail.module.css';

export default function IdeaDetail() {
  const { id } = useParams<{ id: string }>();
  const { ideasMap, segmentsMap, ideasByConversation } = useData();

  const idea = ideasMap.get(Number(id));

  const linkedSegments = useMemo(() => {
    if (!idea) return [];
    return idea.segment_ids
      .map((sid) => segmentsMap.get(sid))
      .filter(Boolean)
      .sort((a, b) => b!.composite_score - a!.composite_score);
  }, [idea, segmentsMap]);

  const relatedIdeas = useMemo(() => {
    if (!idea) return [];
    const siblings = ideasByConversation.get(idea.conversation_id) || [];
    return siblings.filter((i) => i.id !== idea.id);
  }, [idea, ideasByConversation]);

  if (!idea) {
    return (
      <div className={styles.notFound}>
        <p>Idea not found.</p>
        <Link to="/ideas">Back to Ideas</Link>
      </div>
    );
  }

  const features = idea.key_features
    ? idea.key_features.split(',').map((f) => f.trim()).filter(Boolean)
    : [];

  return (
    <div className={styles.layout}>
      <div className={styles.left}>
        <Link to="/ideas" className={styles.backLink}>
          &larr; All Ideas
        </Link>

        <h1 className={styles.name}>{idea.name}</h1>

        <div className={styles.badges}>
          <ScoreBadge score={idea.top_score} size="lg" />
          <CategoryBadge category={idea.category} />
          <MaturityBadge maturity={idea.maturity} />
          <SourceBadge source={idea.source_name} />
        </div>

        <p className={styles.description}>{idea.description}</p>

        {features.length > 0 && (
          <div className={styles.features}>
            <h3 className={styles.sectionTitle}>Key Features</h3>
            <div className={styles.featurePills}>
              {features.map((f, i) => (
                <span key={i} className={styles.featurePill}>
                  {f}
                </span>
              ))}
            </div>
          </div>
        )}

        {idea.method && (
          <div className={styles.method}>
            <span className={styles.methodLabel}>Method:</span> {idea.method}
          </div>
        )}

        <div className={styles.radarWrap}>
          <ScoreRadar
            game={idea.score_components.game}
            dh={idea.score_components.dh}
            novelty={idea.score_components.novelty}
            density={idea.score_components.density}
            creative={idea.score_components.creative}
          />
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.tabs}>
          <h3 className={styles.tabTitle}>Segments</h3>
          <span className={styles.tabCount}>{linkedSegments.length}</span>
        </div>

        <div className={styles.segmentList}>
          {linkedSegments.map((seg) => (
            <div key={seg!.id} className={styles.segmentCard}>
              <div className={styles.segmentHeader}>
                <ScoreBadge score={seg!.composite_score} size="sm" />
                <span className={styles.segmentTitle}>
                  {seg!.conversation_title}
                </span>
                <span className={styles.segmentChars}>
                  {seg!.char_count.toLocaleString()} chars
                </span>
              </div>
              <p className={styles.segmentPreview}>{seg!.text_preview}</p>
              <div className={styles.segmentBar}>
                <ScoreBar
                  game={seg!.game_score}
                  dh={seg!.dh_score}
                  novelty={seg!.novelty_score}
                  density={seg!.density_score}
                  creative={0}
                />
              </div>
            </div>
          ))}
          {linkedSegments.length === 0 && (
            <p className={styles.emptyMsg}>No linked segments found.</p>
          )}
        </div>

        <div className={styles.convLink}>
          <Link to={`/conversation/${idea.conversation_id}`}>
            View Full Conversation &rarr;
          </Link>
        </div>

        {relatedIdeas.length > 0 && (
          <div className={styles.related}>
            <h3 className={styles.sectionTitle}>Related Ideas</h3>
            <div className={styles.relatedGrid}>
              {relatedIdeas.map((ri) => (
                <Link
                  key={ri.id}
                  to={`/ideas/${ri.id}`}
                  className={styles.relatedCard}
                >
                  <ScoreBadge score={ri.top_score} size="sm" />
                  <div className={styles.relatedInfo}>
                    <span className={styles.relatedName}>{ri.name}</span>
                    <CategoryBadge category={ri.category} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
