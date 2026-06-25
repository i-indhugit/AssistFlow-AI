import api from "./api";
import { AnalyticsOverview, AnalyticsCharts } from "@/types/analytics";

export async function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  const response = await api.get<AnalyticsOverview>("/api/analytics/overview");
  return response.data;
}

export async function getAnalyticsCharts(): Promise<AnalyticsCharts> {
  const response = await api.get<AnalyticsCharts>("/api/analytics/charts");
  return response.data;
}
