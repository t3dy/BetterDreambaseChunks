import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { Idea, Segment, ConversationMeta, Bundle, BundlesExport, ScoresExport, ConversationFull, DocFile } from '../types';

const BASE = import.meta.env.BASE_URL;

interface DataContextType {
  ideas: Idea[];
  segments: Segment[];
  conversations: ConversationMeta[];
  bundles: Bundle[];
  bundlesExport: BundlesExport | null;
  scores: ScoresExport | null;
  docs: DocFile[];
  ideasMap: Map<number, Idea>;
  segmentsMap: Map<number, Segment>;
  conversationsMap: Map<number, ConversationMeta>;
  ideasByConversation: Map<number, Idea[]>;
  segmentsByConversation: Map<number, Segment[]>;
  loadConversationFull: (id: number) => Promise<ConversationFull | null>;
  loading: boolean;
  error: string | null;
}

const DataContext = createContext<DataContextType | null>(null);

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}

async function fetchJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}data/${path}`);
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
  return res.json();
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [conversations, setConversations] = useState<ConversationMeta[]>([]);
  const [bundlesExport, setBundlesExport] = useState<BundlesExport | null>(null);
  const [scores, setScores] = useState<ScoresExport | null>(null);
  const [docs, setDocs] = useState<DocFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [convCache] = useState<Map<number, ConversationFull>>(new Map());

  useEffect(() => {
    Promise.all([
      fetchJSON<{ ideas: Idea[] }>('ideas.json'),
      fetchJSON<{ segments: Segment[] }>('segments.json'),
      fetchJSON<{ conversations: ConversationMeta[] }>('conversations.json'),
      fetchJSON<BundlesExport>('bundles.json'),
      fetchJSON<ScoresExport>('scores.json'),
      fetchJSON<DocFile[]>('docs.json').catch(() => []),
    ])
      .then(([ideasData, segsData, convsData, bundlesData, scoresData, docsData]) => {
        setIdeas(ideasData.ideas);
        setSegments(segsData.segments);
        setConversations(convsData.conversations);
        setBundlesExport(bundlesData);
        setScores(scoresData);
        setDocs(docsData);
        setLoading(false);
        console.log(
          `Loaded ${ideasData.ideas.length} ideas, ${segsData.segments.length} segments, ${convsData.conversations.length} conversations`
        );
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Build indexes
  const ideasMap = new Map(ideas.map((i) => [i.id, i]));
  const segmentsMap = new Map(segments.map((s) => [s.id, s]));
  const conversationsMap = new Map(conversations.map((c) => [c.id, c]));

  const ideasByConversation = new Map<number, Idea[]>();
  for (const idea of ideas) {
    const arr = ideasByConversation.get(idea.conversation_id) || [];
    arr.push(idea);
    ideasByConversation.set(idea.conversation_id, arr);
  }

  const segmentsByConversation = new Map<number, Segment[]>();
  for (const seg of segments) {
    const arr = segmentsByConversation.get(seg.conversation_id) || [];
    arr.push(seg);
    segmentsByConversation.set(seg.conversation_id, arr);
  }

  const loadConversationFull = async (id: number): Promise<ConversationFull | null> => {
    if (convCache.has(id)) return convCache.get(id)!;
    try {
      const data = await fetchJSON<ConversationFull>(`conversations/${id}.json`);
      convCache.set(id, data);
      return data;
    } catch {
      return null;
    }
  };

  return (
    <DataContext.Provider
      value={{
        ideas,
        segments,
        conversations,
        bundles: bundlesExport?.bundles || [],
        bundlesExport,
        scores,
        docs,
        ideasMap,
        segmentsMap,
        conversationsMap,
        ideasByConversation,
        segmentsByConversation,
        loadConversationFull,
        loading,
        error,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
