import api from "./api";
import { Document, DocumentStats, DocumentInsights, DocumentChunk } from "@/types/document";

export async function getDocuments(): Promise<Document[]> {
  const response = await api.get<Document[]>("/api/documents");
  return response.data;
}

export async function searchDocuments(q?: string, category?: string): Promise<Document[]> {
  const params: Record<string, string> = {};
  if (q) params.q = q;
  if (category) params.category = category;
  
  const response = await api.get<Document[]>("/api/documents/search", { params });
  return response.data;
}

export async function uploadDocument(file: File, category: string = "Product Guides"): Promise<Document> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("category", category);

  const response = await api.post<Document>("/api/documents/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
}

export async function updateDocumentCategory(id: string, category: string): Promise<Document> {
  const response = await api.patch<Document>(`/api/documents/${id}`, { category });
  return response.data;
}

export async function deleteDocument(id: string): Promise<void> {
  await api.delete(`/api/documents/${id}`);
}

export async function reindexDocument(id: string): Promise<void> {
  await api.post(`/api/documents/${id}/reindex`);
}

export async function getDocumentStats(): Promise<DocumentStats> {
  const response = await api.get<DocumentStats>("/api/documents/stats");
  return response.data;
}

export async function getDocumentChunks(id: string): Promise<DocumentChunk[]> {
  const response = await api.get<DocumentChunk[]>(`/api/documents/${id}/chunks`);
  return response.data;
}

export async function getKnowledgeInsights(): Promise<DocumentInsights> {
  const response = await api.get<DocumentInsights>("/api/documents/insights");
  return response.data;
}

export async function downloadDocumentFile(id: string, filename: string): Promise<void> {
  const response = await api.get(`/api/documents/${id}/download`, {
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
