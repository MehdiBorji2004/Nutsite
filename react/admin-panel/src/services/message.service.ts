import { apiRequest } from "./api";
import type { ContactMessage } from "../types";

interface ApiMessage {
  id: number;
  name: string;
  phone: string;
  message: string;
  date: string;
  is_read: boolean;
}

interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface MessageSummary {
  total: number;
  unread: number;
  read: number;
}

export interface MessagePage {
  items: ContactMessage[];
  count: number;
  pageSize: number;
}

function mapMessage(message: ApiMessage): ContactMessage {
  const date = new Date(message.date);
  const formattedDate = Number.isNaN(date.getTime())
    ? message.date
    : new Intl.DateTimeFormat("fa-IR", { dateStyle: "short", timeStyle: "short" }).format(date);

  return {
    id: message.id,
    name: message.name,
    phone: message.phone,
    message: message.message,
    date: formattedDate,
    read: message.is_read,
  };
}

export async function getMessages(
  page = 1,
  pageSize = 100,
  search = "",
  filter: "all" | "unread" | "read" = "all",
): Promise<MessagePage> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  if (search.trim()) params.set("search", search.trim());
  if (filter !== "all") params.set("is_read", String(filter === "read"));
  const response = await apiRequest<PaginatedResponse<ApiMessage>>(`/messages/?${params.toString()}`);
  return { items: response.results.map(mapMessage), count: response.count, pageSize };
}

export function getMessageSummary(): Promise<MessageSummary> {
  return apiRequest<MessageSummary>("/messages/summary/");
}

export async function markMessageAsRead(id: number): Promise<ContactMessage> {
  const response = await apiRequest<ApiMessage>(`/messages/${id}/`, {
    method: "PATCH",
    body: JSON.stringify({ is_read: true }),
  });
  return mapMessage(response);
}

export function deleteMessage(id: number): Promise<void> {
  return apiRequest<void>(`/messages/${id}/`, { method: "DELETE" });
}
