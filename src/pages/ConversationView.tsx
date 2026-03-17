import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataProvider';
import ScoreBadge from '../components/badges/ScoreBadge';
import SourceBadge from '../components/badges/SourceBadge';
import type { ConversationFull } from '../types';
import styles from './ConversationView.module.css';

const ROLE_CLASSES: Record<string, string> = {
  user: styles.roleUser,
  assistant: styles.roleAssistant,
  system: styles.roleSystem,
};

export default function ConversationView() {
  const { id } = useParams<{ id: string }>();
  const { loadConversationFull, conversationsMap } = useData();
  const [conv, setConv] = useState<ConversationFull | null>(null);
  const [loading, setLoading] = useState(true);

  const convId = Number(id);
  const meta = conversationsMap.get(convId);

  useEffect(() => {
    setLoading(true);
    loadConversationFull(convId).then((data) => {
      setConv(data);
      setLoading(false);
    });
  }, [convId, loadConversationFull]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <span>Loading conversation...</span>
      </div>
    );
  }

  if (!conv) {
    return (
      <div className={styles.notFound}>
        <p>Conversation not found.</p>
        <Link to="/ideas">Back to Ideas</Link>
      </div>
    );
  }

  const highScoreSegIds = new Set(
    conv.segments.filter((s) => s.composite_score >= 20).map((s) => s.id)
  );

  const segmentScoreMap = new Map(
    conv.segments.map((s) => [s.id, s.composite_score])
  );

  return (
    <div className={styles.layout}>
      <aside className={styles.timeline}>
        <div className={styles.timelineHeader}>
          <h3 className={styles.timelineTitle}>Segments</h3>
        </div>
        <div className={styles.timelineList}>
          {conv.segments.map((seg) => (
            <div
              key={seg.id}
              className={`${styles.timelineItem} ${seg.composite_score >= 20 ? styles.timelineHot : ''}`}
              title={`Segment ${seg.segment_index} - Score: ${seg.composite_score.toFixed(1)}`}
            >
              <ScoreBadge score={seg.composite_score} size="sm" />
              <span className={styles.timelineIndex}>#{seg.segment_index}</span>
            </div>
          ))}
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <h1 className={styles.convTitle}>{conv.title}</h1>
            <SourceBadge source={conv.source_name} />
          </div>
          <div className={styles.headerMeta}>
            <span>{conv.message_count} messages</span>
            {meta && <span>{meta.char_count.toLocaleString()} characters</span>}
            {conv.ideas.length > 0 && (
              <span>{conv.ideas.length} ideas extracted</span>
            )}
          </div>
          {conv.ideas.length > 0 && (
            <div className={styles.ideaLinks}>
              {conv.ideas.map((idea) => (
                <Link
                  key={idea.id}
                  to={`/ideas/${idea.id}`}
                  className={styles.ideaLink}
                >
                  {idea.name}
                </Link>
              ))}
            </div>
          )}
        </header>

        <div className={styles.messages}>
          {conv.messages.map((msg) => {
            const isHighSegment =
              msg.segment_id !== null && highScoreSegIds.has(msg.segment_id);
            const segScore =
              msg.segment_id !== null
                ? segmentScoreMap.get(msg.segment_id)
                : null;

            return (
              <div
                key={msg.id}
                className={`${styles.message} ${ROLE_CLASSES[msg.role] || styles.roleSystem} ${isHighSegment ? styles.messageHighlight : ''}`}
              >
                <div className={styles.messageHeader}>
                  <span className={styles.messageRole}>{msg.role}</span>
                  {segScore !== undefined && segScore !== null && (
                    <span className={styles.messageSegScore}>
                      seg:{segScore.toFixed(0)}
                    </span>
                  )}
                  <span className={styles.messageChars}>
                    {msg.char_count.toLocaleString()} chars
                  </span>
                </div>
                <div className={styles.messageContent}>{msg.content}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
