import type { Category, Product } from "../types";
import { apiRequest } from "./api";

interface PaginatedResponse<T> { count: number; next: string | null; previous: string | null; results: T[] }
interface ApiCategory { id: number; name: string; slug: string; description: string; is_active: boolean; color: Category["color"]; image_url: string; products_count: number }
interface ApiProduct { id: number; category: number; name: string; slug: string; short_desc: string; full_desc: string; image_url: string; is_featured: boolean; is_active: boolean; created_at: string }
export type CategoryDraft = Omit<Category, "id"> | Category;
export type ProductDraft = Omit<Product, "id"> | Product;

function dateLabel(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("fa-IR", { dateStyle: "short" }).format(date);
}

function mapCategory(item: ApiCategory): Category {
  return { id: item.id, name: item.name, slug: item.slug, description: item.description || "", active: item.is_active, color: item.color, image: item.image_url || "" };
}

function mapProduct(item: ApiProduct): Product {
  return { id: item.id, name: item.name, categoryId: item.category, shortDesc: item.short_desc || "", fullDesc: item.full_desc || "", featured: item.is_featured, active: item.is_active, image: item.image_url || "", createdAt: dateLabel(item.created_at) };
}

function dataUrlToBlob(dataUrl: string): Blob {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  if (!match) throw new Error("فرمت تصویر انتخاب‌شده معتبر نیست.");
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: match[1] });
}

function categoryFormData(item: CategoryDraft): FormData {
  const form = new FormData();
  form.set("name", item.name.trim());
  form.set("slug", item.slug.trim());
  form.set("description", item.description.trim());
  form.set("is_active", String(item.active));
  form.set("color", item.color);
  if (item.image?.startsWith("data:image/")) form.set("image", dataUrlToBlob(item.image), "category.webp");
  else if (item.removeImage) form.set("remove_image", "true");
  return form;
}

function productFormData(item: ProductDraft): FormData {
  const form = new FormData();
  form.set("name", item.name.trim());
  form.set("category", String(item.categoryId));
  form.set("short_desc", item.shortDesc.trim());
  form.set("full_desc", item.fullDesc.trim());
  form.set("is_featured", String(item.featured));
  form.set("is_active", String(item.active));
  if (item.image.startsWith("data:image/")) form.set("image", dataUrlToBlob(item.image), "product.webp");
  return form;
}

async function list<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  let hasNext = true;
  while (hasNext) {
    const params = new URLSearchParams({ page_size: "100", page: String(page) });
    const response = await apiRequest<PaginatedResponse<T>>(`${path}?${params.toString()}`);
    items.push(...response.results);
    hasNext = Boolean(response.next);
    page += 1;
  }
  return items;
}

export async function getCategories(): Promise<Category[]> {
  return (await list<ApiCategory>("/categories/")).map(mapCategory);
}
export async function getProducts(): Promise<Product[]> {
  return (await list<ApiProduct>("/products/")).map(mapProduct);
}
export async function createCategory(item: CategoryDraft): Promise<Category> {
  return mapCategory(await apiRequest<ApiCategory>("/categories/", { method: "POST", body: categoryFormData(item) }));
}
export async function updateCategory(item: Category): Promise<Category> {
  return mapCategory(await apiRequest<ApiCategory>(`/categories/${item.id}/`, { method: "PATCH", body: categoryFormData(item) }));
}
export function deleteCategory(id: number): Promise<void> { return apiRequest<void>(`/categories/${id}/`, { method: "DELETE" }); }
export async function createProduct(item: ProductDraft): Promise<Product> {
  return mapProduct(await apiRequest<ApiProduct>("/products/", { method: "POST", body: productFormData(item) }));
}
export async function updateProduct(item: Product): Promise<Product> {
  return mapProduct(await apiRequest<ApiProduct>(`/products/${item.id}/`, { method: "PATCH", body: productFormData(item) }));
}
export function deleteProduct(id: number): Promise<void> { return apiRequest<void>(`/products/${id}/`, { method: "DELETE" }); }
