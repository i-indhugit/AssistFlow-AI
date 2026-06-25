export interface AnalyticsOverview {
  total_queries: number;
  average_confidence: number;
  escalations_count: number;
  escalation_rate: number;
  active_documents: number;
  resolved_today: number;
  customer_satisfaction: number;
  average_response_time: string;
}

export interface DailyTrend {
  date: string;
  questions: number;
  escalations: number;
}

export interface ConfidenceSegment {
  name: string;
  value: number;
}

export interface DocUsage {
  filename: string;
  citations: number;
}

export interface AnalyticsCharts {
  daily_trends: DailyTrend[];
  confidence_distribution: ConfidenceSegment[];
  document_usage: DocUsage[];
}
