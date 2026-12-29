import type { AdminData } from '../types';

const STORAGE_KEY = 'agha-admin-v2-data';
const MAX_STORAGE_BYTES = 4 * 1024 * 1024;
const MAX_SERIALIZED_CHARS = 5_500_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function isSafeImageSource(value: unknown): value is string {
  return isString(value) && value.length <= 1_100_000
    && (value === '' || /^\/assets\/[a-zA-Z0-9._-]+$/.test(value) || /^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(value));
}

function validCategory(value: unknown): boolean {
  return isRecord(value) && isId(value.id) && isString(value.name) && value.name.length <= 120
    && isString(value.slug) && value.slug.length <= 100 && isString(value.description)
    && isBoolean(value.active) && ['sand', 'peach', 'olive', 'rose'].includes(String(value.color));
}

function validProduct(value: unknown): boolean {
  return isRecord(value) && isId(value.id) && isString(value.name) && value.name.length <= 140
    && isId(value.categoryId) && isString(value.shortDesc) && value.shortDesc.length <= 220
    && isString(value.fullDesc) && value.fullDesc.length <= 5000 && isBoolean(value.featured)
    && isBoolean(value.active) && isSafeImageSource(value.image) && isString(value.createdAt);
}

function validNews(value: unknown): boolean {
  return isRecord(value) && isId(value.id) && isString(value.title) && value.title.length <= 180
    && isString(value.summary) && value.summary.length <= 500 && isString(value.body)
    && value.body.length <= 20000 && isBoolean(value.published) && isString(value.date)
    && isSafeImageSource(value.cover) && Number.isSafeInteger(value.gallery)
    && Number(value.gallery) >= 0 && Number(value.gallery) <= 100;
}

function validFactoryImage(value: unknown): boolean {
  return isRecord(value) && isId(value.id) && isString(value.title) && value.title.length <= 120
    && isSafeImageSource(value.image) && isBoolean(value.active)
    && Number.isSafeInteger(value.order) && Number(value.order) > 0 && Number(value.order) <= 9999;
}

function validMessage(value: unknown): boolean {
  return isRecord(value) && isId(value.id) && isString(value.name) && value.name.length <= 150
    && isString(value.phone) && value.phone.length <= 40 && isString(value.message)
    && value.message.length <= 10000 && isString(value.date) && isBoolean(value.read);
}

function validSettings(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const textFields = ['brandName', 'tagline', 'about', 'phone1', 'phone2', 'address', 'instagram'];
  if (!textFields.every((key) => isString(value[key]))) return false;
  if (String(value.brandName).length > 100 || String(value.tagline).length > 180
    || String(value.about).length > 2000 || String(value.phone1).length > 25
    || String(value.phone2).length > 25 || String(value.address).length > 500
    || String(value.instagram).length > 300) return false;
  return isSafeImageSource(value.logo);
}

function hasUniqueIds(items: unknown[]): boolean {
  const ids = items.map((item) => isRecord(item) ? item.id : null);
  return ids.every(isId) && new Set(ids).size === ids.length;
}

export function isAdminData(value: unknown): value is AdminData {
  if (!isRecord(value)) return false;
  if (!Array.isArray(value.categories) || value.categories.length > 500 || !value.categories.every(validCategory) || !hasUniqueIds(value.categories)) return false;
  if (!Array.isArray(value.products) || value.products.length > 5000 || !value.products.every(validProduct) || !hasUniqueIds(value.products)) return false;
  if (!Array.isArray(value.news) || value.news.length > 2000 || !value.news.every(validNews) || !hasUniqueIds(value.news)) return false;
  if (!Array.isArray(value.factory) || value.factory.length > 1000 || !value.factory.every(validFactoryImage) || !hasUniqueIds(value.factory)) return false;
  if (!Array.isArray(value.messages) || value.messages.length > 10000 || !value.messages.every(validMessage) || !hasUniqueIds(value.messages)) return false;
  const categoryIds = new Set(value.categories.map((category) => (category as { id: number }).id));
  if (!value.products.every((product) => categoryIds.has((product as { categoryId: number }).categoryId))) return false;
  return validSettings(value.settings);
}

export function readStoredAdminData(fallback: AdminData): AdminData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || raw.length > MAX_SERIALIZED_CHARS) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isAdminData(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/** A single-key write avoids partially persisted state when the browser quota is exceeded. */
export function writeStoredData(data: AdminData): boolean {
  try {
    const serialized = JSON.stringify(data);
    if (new Blob([serialized]).size > MAX_STORAGE_BYTES) return false;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}
