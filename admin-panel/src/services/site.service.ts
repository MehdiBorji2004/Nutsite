import type { FactoryImage, SiteSettings } from "../types";
import { apiRequest } from "./api";

interface ApiFactoryImage {
  id: number;
  title: string;
  image_url: string;
  is_active: boolean;
  sort_order: number;
}
interface ApiSiteSettings {
  id: number;
  brand_name: string;
  tagline: string;
  logo_url: string;
  about_short: string;
  phone_1: string;
  phone_2: string;
  address: string;
  instagram: string;
  map_embed: string;
}
export interface DashboardSummary {
  products: number;
  active_products: number;
  categories: number;
  active_categories: number;
  news: number;
  published_news: number;
  messages: number;
  unread_messages: number;
  factory_images: number;
  active_factory_images: number;
}
interface Paginated<T> {
  results: T[];
  next: string | null;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  if (!match) throw new Error("فرمت تصویر انتخاب‌شده معتبر نیست.");
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: match[1] });
}
function mapFactory(item: ApiFactoryImage): FactoryImage {
  return {
    id: item.id,
    title: item.title,
    image: item.image_url || "",
    active: item.is_active,
    order: item.sort_order,
  };
}
function mapSettings(item: ApiSiteSettings): SiteSettings {
  return {
    brandName: item.brand_name,
    tagline: item.tagline,
    about: item.about_short,
    phone1: item.phone_1,
    phone2: item.phone_2,
    address: item.address,
    instagram: item.instagram,
    mapEmbed: item.map_embed || "",
    logo: item.logo_url || "",
  };
}
function settingsForm(value: SiteSettings): FormData {
  const form = new FormData();
  form.set("brand_name", value.brandName);
  form.set("tagline", value.tagline);
  form.set("about_short", value.about);
  form.set("phone_1", value.phone1);
  form.set("phone_2", value.phone2);
  form.set("address", value.address);
  form.set("instagram", value.instagram);
  form.set("map_embed", value.mapEmbed);
  if (value.logo.startsWith("data:image/"))
    form.set("logo", dataUrlToBlob(value.logo), "site-logo.webp");
  return form;
}
export async function getFactoryImages(): Promise<FactoryImage[]> {
  const all: ApiFactoryImage[] = [];
  let url: string | null = "/factory-images/?page_size=100";
  while (url) {
    const result: Paginated<ApiFactoryImage> =
      await apiRequest<Paginated<ApiFactoryImage>>(url);
    all.push(...result.results);
    url = result.next
      ? new URL(result.next).pathname + new URL(result.next).search
      : null;
  }
  return all.map(mapFactory);
}
export async function createFactoryImage(
  value: Omit<FactoryImage, "id">,
): Promise<FactoryImage> {
  const form = new FormData();
  form.set("title", value.title);
  form.set("is_active", String(value.active));
  form.set("sort_order", String(value.order));
  if (value.image.startsWith("data:image/"))
    form.set("image", dataUrlToBlob(value.image), "factory-image.webp");
  else throw new Error("لطفاً یک فایل تصویر انتخاب کنید.");
  return mapFactory(
    await apiRequest<ApiFactoryImage>("/factory-images/", {
      method: "POST",
      body: form,
    }),
  );
}
export async function updateFactoryImage(
  value: FactoryImage,
): Promise<FactoryImage> {
  const form = new FormData();
  form.set("title", value.title);
  form.set("is_active", String(value.active));
  form.set("sort_order", String(value.order));
  if (value.image.startsWith("data:image/"))
    form.set("image", dataUrlToBlob(value.image), "factory-image.webp");
  return mapFactory(
    await apiRequest<ApiFactoryImage>(`/factory-images/${value.id}/`, {
      method: "PATCH",
      body: form,
    }),
  );
}
export function deleteFactoryImage(id: number): Promise<void> {
  return apiRequest<void>(`/factory-images/${id}/`, { method: "DELETE" });
}
export async function getSiteSettings(): Promise<SiteSettings> {
  return mapSettings(await apiRequest<ApiSiteSettings>("/site-settings/"));
}
export async function saveSiteSettings(
  value: SiteSettings,
): Promise<SiteSettings> {
  return mapSettings(
    await apiRequest<ApiSiteSettings>("/site-settings/1/", {
      method: "PATCH",
      body: settingsForm(value),
    }),
  );
}
export function getDashboardSummary(): Promise<DashboardSummary> {
  return apiRequest<DashboardSummary>("/dashboard-summary/");
}
