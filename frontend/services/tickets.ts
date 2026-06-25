import api from "./api";
import { Ticket, CreateTicketPayload, UpdateTicketPayload, TicketMessage, Notification } from "@/types/ticket";

export async function createTicket(payload: CreateTicketPayload): Promise<Ticket> {
  console.log("[tickets] POST /api/tickets →", payload);
  const response = await api.post<Ticket>("/api/tickets", payload);
  console.log("[tickets] Created ticket:", response.data);
  return response.data;
}

export async function getTickets(): Promise<Ticket[]> {
  console.log("[tickets] GET /api/tickets");
  const response = await api.get<Ticket[]>("/api/tickets");
  return response.data;
}

export async function getTicket(ticketId: string): Promise<Ticket> {
  const response = await api.get<Ticket>(`/api/tickets/${ticketId}`);
  return response.data;
}

export async function updateTicket(ticketId: string, payload: UpdateTicketPayload): Promise<Ticket> {
  console.log(`[tickets] PATCH /api/tickets/${ticketId} →`, payload);
  const response = await api.patch<Ticket>(`/api/tickets/${ticketId}`, payload);
  return response.data;
}

export async function deleteTicket(ticketId: string): Promise<void> {
  console.log(`[tickets] DELETE /api/tickets/${ticketId}`);
  await api.delete(`/api/tickets/${ticketId}`);
}

// Legacy: kept for ChatPlayground escalation
export async function resolveTicket(ticketId: string): Promise<Ticket> {
  const response = await api.put<Ticket>(`/api/tickets/${ticketId}/resolve`);
  return response.data;
}

// Legacy: kept for ChatPlayground escalation – creates via old signature
export async function createTicketLegacy(conversationId: string, customerQuestion: string): Promise<Ticket> {
  return createTicket({
    title: "Customer Escalation",
    customer_question: customerQuestion,
    priority: "medium",
    category: "general",
    conversation_id: conversationId,
  });
}

// Support Messages API Calls
export async function getTicketMessages(ticketId: string): Promise<TicketMessage[]> {
  const response = await api.get<TicketMessage[]>(`/api/tickets/${ticketId}/messages`);
  return response.data;
}

export async function createTicketMessage(
  ticketId: string,
  payload: { content: string; attachments?: Array<{ filename: string; storage_path: string; url: string }> }
): Promise<TicketMessage> {
  const response = await api.post<TicketMessage>(`/api/tickets/${ticketId}/messages`, payload);
  return response.data;
}

export async function uploadTicketAttachment(
  ticketId: string,
  file: File
): Promise<{ filename: string; storage_path: string; url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<{ filename: string; storage_path: string; url: string }>(
    `/api/tickets/${ticketId}/attachments`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );
  return response.data;
}

// Notifications API Calls
export async function getNotifications(): Promise<Notification[]> {
  const response = await api.get<Notification[]>("/api/notifications");
  return response.data;
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await api.post("/api/notifications/read-all");
}

