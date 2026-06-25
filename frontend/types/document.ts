export interface Document {
  id: string;
  user_id: string;
  filename: string;
  file_type: string;
  file_size: number;
  storage_path: string;
  is_indexed: boolean;
  category: string;
  last_used_at?: string | null;
  num_chunks: number;
  created_at: string;
  updated_at: string;
}

export interface DocumentStats {
  total_documents: number;
  total_chunks: number;
  indexed_count: number;
}

export interface ReferencedDoc {
  filename: string;
  references: number;
}

export interface AskedTopic {
  topic: string;
  count: number;
}

export interface KnowledgeGap {
  query: string;
  confidence: number;
  created_at: string;
}

export interface DocumentInsights {
  most_referenced: ReferencedDoc[];
  most_asked_topics: AskedTopic[];
  coverage_score: number;
  knowledge_gaps: KnowledgeGap[];
}

export interface DocumentChunk {
  id: string;
  document_id: string;
  chunk_index: number;
  chunk_text: string;
  page_number: number | null;
  created_at: string;
}
