export type TicketPriority = "low" | "medium" | "high" | "critical";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed" | "escalated" | "waiting_for_customer";

export interface Ticket {
  id: string;
  user_id: string;
  conversation_id: string | null;
  title: string;
  customer_question: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  assigned_to: string | null;
  resolution_notes: string | null;
  expected_resolution_time: string | null;
  assigned_at: string | null;
  in_progress_at: string | null;
  waiting_for_customer_at: string | null;
  escalated_at: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTicketPayload {
  title: string;
  customer_question: string;
  priority: TicketPriority;
  category?: string;
  conversation_id?: string;
}

export interface UpdateTicketPayload {
  title?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  assigned_to?: string;
  category?: string;
  resolution_notes?: string;
  internal_notes?: string;
  expected_resolution_time?: string;
}

export interface TicketMessage {
  id: string;
  ticket_id: string;
  sender_role: "customer" | "agent";
  sender_name: string;
  content: string;
  attachments: Array<{ filename: string; storage_path: string; url: string }> | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  ticket_id: string | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

