import type { LucideIcon } from 'lucide-react';

export type EntityId = number;

export interface Category {
  id: EntityId;
  name: string;
  slug: string;
  description: string;
  active: boolean;
  color: 'sand' | 'peach' | 'olive' | 'rose';
  image?: string;
  removeImage?: boolean;
}

export interface Product {
  id: EntityId;
  name: string;
  categoryId: EntityId;
  shortDesc: string;
  fullDesc: string;
  featured: boolean;
  active: boolean;
  image: string;
  createdAt: string;
}

export interface NewsGalleryImage {
  id: EntityId;
  image: string;
  caption: string;
  sortOrder: number;
}

export interface NewsItem {
  id: EntityId;
  title: string;
  summary: string;
  body: string;
  published: boolean;
  date: string;
  cover: string;
  gallery: number;
  galleryImages?: NewsGalleryImage[];
  newGalleryImages?: string[];
  removedGalleryImageIds?: EntityId[];
  publishedAt?: string;
  removeCover?: boolean;
}

export interface FactoryImage {
  id: EntityId;
  title: string;
  image: string;
  active: boolean;
  order: number;
}

export interface ContactMessage {
  id: EntityId;
  name: string;
  phone: string;
  message: string;
  date: string;
  read: boolean;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  about: string;
  phone1: string;
  phone2: string;
  address: string;
  instagram: string;
  mapEmbed: string;
  logo: string;
}

export interface AdminData {
  categories: Category[];
  products: Product[];
  news: NewsItem[];
  factory: FactoryImage[];
  messages: ContactMessage[];
  settings: SiteSettings;
}

export type PageId =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'news'
  | 'factory'
  | 'messages'
  | 'settings';

export type ContentSection = 'products' | 'categories' | 'news' | 'factory';

export interface EntityBySection {
  products: Product;
  categories: Category;
  news: NewsItem;
  factory: FactoryImage;
}

export type EntityDraft = Omit<Product, 'id'> | Omit<Category, 'id'> | Omit<NewsItem, 'id'> | Omit<FactoryImage, 'id'>;

export type EntityModalState =
  | { type: 'create'; section: ContentSection }
  | { type: 'edit'; section: 'products'; item: Product }
  | { type: 'edit'; section: 'categories'; item: Category }
  | { type: 'edit'; section: 'news'; item: NewsItem }
  | { type: 'edit'; section: 'factory'; item: FactoryImage };

export interface NavigationItem {
  id: PageId;
  label: string;
  icon: LucideIcon;
  group: string;
}
