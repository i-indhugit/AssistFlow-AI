import api from "./api";
import { Conversation, Message } from "@/types/chat";

export async function createConversation(title?: string): Promise<Conversation> {
  const response = await api.post<Conversation>("/api/chat/conversations", { title });
  return response.data;
}

export async function getConversations(): Promise<Conversation[]> {
  const response = await api.get<Conversation[]>("/api/chat/conversations");
  return response.data;
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const response = await api.get<Message[]>(`/api/chat/conversations/${conversationId}/messages`);
  return response.data;
}

export async function sendMessage(conversationId: string, content: string): Promise<Message> {
  const response = await api.post<Message>(`/api/chat/conversations/${conversationId}/messages`, { content });
  return response.data;
}
