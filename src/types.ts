export interface Idea {
  id: number;
  conversation_id: number;
  name: string;
  category: string;
  maturity: string;
  description: string;
  key_features: string;
  method: string;
  created_at: string;
  conversation_title: string;
  source_name: string;
  segment_ids: number[];
  top_score: number;
  score_components: {
    game: number;
    dh: number;
    novelty: number;
    density: number;
    creative: number;
  };
}

export interface Segment {
  id: number;
  conversation_id: number;
  segment_index: number;
  char_count: number;
  message_count: number;
  segment_type: string;
  text_preview: string;
  composite_score: number;
  game_score: number;
  dh_score: number;
  novelty_score: number;
  density_score: number;
  term_hits: string;
  conversation_title: string;
  source_name: string;
  idea_ids: number[];
}

export interface ConversationMeta {
  id: number;
  title: string;
  source_name: string;
  message_count: number;
  char_count: number;
  estimated_pages: number;
  folder_path: string | null;
  segment_count: number;
  top_segment_score: number;
  idea_count: number;
  idea_names: string[];
  tags: { name: string; confidence: number }[];
}

export interface Bundle {
  conv_id: number;
  conv_title: string;
  source: string;
  segment_count: number;
  top_score: number;
  segment_ids: number[];
  ideas_extracted: number;
  idea_names: string[];
  extraction_timestamp: string;
}

export interface BundlesExport {
  generated_at: string;
  pipeline_config: {
    limit: number;
    min_score: number;
    total_segments_queried: number;
    after_dedup: number;
    removed_dupes: number;
    conversations_bundled: number;
  };
  bundles: Bundle[];
}

export interface ScoresExport {
  generated_at: string;
  total_segments: number;
  scored_segments: number;
  distribution: {
    buckets: { min: number; max: number; count: number }[];
    thresholds: { threshold: number; count: number; pct: number }[];
  };
  component_means: {
    all: { game: number; dh: number; novelty: number; density: number };
    above_20: { game: number; dh: number; novelty: number; density: number };
  };
  source_distribution: {
    all: { source: string; count: number; pct: number }[];
    above_20: { source: string; count: number; pct: number }[];
  };
  classification: Record<string, number>;
}

export interface Message {
  id: number;
  role: string;
  content: string;
  created_at: string | null;
  char_count: number;
  sentiment_label: string | null;
  segment_id: number | null;
}

export interface SegmentInConversation {
  id: number;
  segment_index: number;
  start_message_id: number;
  end_message_id: number;
  char_count: number;
  composite_score: number;
  game_score: number;
  dh_score: number;
  novelty_score: number;
  density_score: number;
}

export interface ConversationFull {
  id: number;
  title: string;
  source_name: string;
  message_count: number;
  messages: Message[];
  segments: SegmentInConversation[];
  ideas: {
    id: number;
    name: string;
    category: string;
    maturity: string;
    description: string;
    key_features: string;
    method: string;
  }[];
}

export interface FilterState {
  categories: Set<string>;
  maturities: Set<string>;
  sources: Set<string>;
  scoreRange: [number, number];
  searchQuery: string;
  sortBy: string;
  sortDirection: 'asc' | 'desc';
  methods: Set<string>;
}

export interface DocFile {
  name: string;
  content: string;
}
