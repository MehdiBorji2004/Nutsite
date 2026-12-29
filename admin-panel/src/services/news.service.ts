import type { NewsGalleryImage, NewsItem } from "../types";
import { apiRequest } from "./api";

interface ApiGalleryImage {
  id: number;
  news: number;
  image_url: string;
  caption: string;
  sort_order: number;
}

interface ApiNewsItem {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  cover_url: string;
  published_at: string;
  is_published: boolean;
  gallery: ApiGalleryImage[];
  gallery_count: number;
}

export type NewsDraft = Omit<NewsItem, "id"> | NewsItem;

interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

function formatPersianDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "short" }).format(date);
}

function toDateInputValue(value?: string): string {
  if (!value) return new Date().toISOString().slice(0, 10);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function mapGalleryImage(image: ApiGalleryImage): NewsGalleryImage {
  return {
    id: image.id,
    image: image.image_url,
    caption: image.caption,
    sortOrder: image.sort_order,
  };
}

function mapNews(item: ApiNewsItem): NewsItem {
  return {
    id: item.id,
    title: item.title,
    summary: item.summary,
    body: item.body,
    published: item.is_published,
    date: formatPersianDate(item.published_at),
    publishedAt: toDateInputValue(item.published_at),
    cover: item.cover_url || "",
    gallery: item.gallery_count,
    galleryImages: (item.gallery || []).map(mapGalleryImage),
  };
}

function dataUrlToBlob(dataUrl: string): Blob {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  if (!match) throw new Error("فرمت تصویر انتخاب‌شده معتبر نیست.");
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: match[1] });
}

function toFormData(item: NewsDraft): FormData {
  const formData = new FormData();
  formData.set("title", item.title.trim());
  formData.set("summary", item.summary.trim());
  formData.set("body", item.body.trim());
  formData.set("is_published", String(item.published));

  const date = item.publishedAt || new Date().toISOString().slice(0, 10);
  formData.set("published_at", new Date(`${date}T12:00:00`).toISOString());

  if (item.cover.startsWith("data:image/")) {
    formData.set("cover", dataUrlToBlob(item.cover), "news-cover.webp");
  } else if (item.removeCover) {
    formData.set("remove_cover", "true");
  }

  return formData;
}

export async function getNews(search = ""): Promise<NewsItem[]> {
  const params = new URLSearchParams({ page_size: "100", ordering: "-published_at" });
  if (search.trim()) params.set("search", search.trim());
  const response = await apiRequest<PaginatedResponse<ApiNewsItem>>(`/news/?${params.toString()}`);
  return response.results.map(mapNews);
}

async function getNewsItem(id: number): Promise<NewsItem> {
  const response = await apiRequest<ApiNewsItem>(`/news/${id}/`);
  return mapNews(response);
}

async function createGalleryImage(newsId: number, imageDataUrl: string, sortOrder: number): Promise<void> {
  const formData = new FormData();
  formData.set("news", String(newsId));
  formData.set("image", dataUrlToBlob(imageDataUrl), "news-gallery.webp");
  formData.set("sort_order", String(sortOrder));
  await apiRequest<ApiGalleryImage>("/news-images/", { method: "POST", body: formData });
}

async function deleteGalleryImage(id: number): Promise<void> {
  await apiRequest<void>(`/news-images/${id}/`, { method: "DELETE" });
}

async function syncGallery(saved: NewsItem, draft: NewsDraft): Promise<NewsItem> {
  const removedIds = draft.removedGalleryImageIds || [];
  const newImages = draft.newGalleryImages || [];

  for (const id of removedIds) {
    await deleteGalleryImage(id);
  }

  const startingOrder = Math.max(0, ...(saved.galleryImages || []).map((image) => image.sortOrder)) + 1;
  for (const [index, image] of newImages.entries()) {
    await createGalleryImage(saved.id, image, startingOrder + index);
  }

  return removedIds.length || newImages.length ? getNewsItem(saved.id) : saved;
}

export async function createNews(item: NewsDraft): Promise<NewsItem> {
  const response = await apiRequest<ApiNewsItem>("/news/", {
    method: "POST",
    body: toFormData(item),
  });
  return syncGallery(mapNews(response), item);
}

export async function updateNews(item: NewsItem): Promise<NewsItem> {
  const response = await apiRequest<ApiNewsItem>(`/news/${item.id}/`, {
    method: "PATCH",
    body: toFormData(item),
  });
  return syncGallery(mapNews(response), item);
}

export function deleteNews(id: number): Promise<void> {
  return apiRequest<void>(`/news/${id}/`, { method: "DELETE" });
}
