import {
  Images, Layers3, LayoutDashboard, MessageSquareText, Newspaper, Package, Settings,
} from 'lucide-react';
import type { NavigationItem, PageId } from '../types';

export const NAVIGATION_ITEMS: NavigationItem[] = [
  { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard, group: 'اصلی' },
  { id: 'products', label: 'محصولات', icon: Package, group: 'مدیریت محتوا' },
  { id: 'categories', label: 'دسته‌بندی‌ها', icon: Layers3, group: 'مدیریت محتوا' },
  { id: 'news', label: 'اخبار و مقالات', icon: Newspaper, group: 'مدیریت محتوا' },
  { id: 'factory', label: 'تصاویر کارخانه', icon: Images, group: 'مدیریت محتوا' },
  { id: 'messages', label: 'پیام‌های دریافتی', icon: MessageSquareText, group: 'ارتباط با مخاطبان' },
  { id: 'settings', label: 'تنظیمات سایت', icon: Settings, group: 'سیستم' },
];

export const PAGE_TITLES: Record<PageId, string> = Object.fromEntries(
  NAVIGATION_ITEMS.map(({ id, label }) => [id, label]),
) as Record<PageId, string>;

export const PAGE_DESCRIPTIONS: Record<PageId, string> = {
  dashboard: 'نمای کلی از وضعیت و عملکرد وب‌سایت شما',
  products: 'مدیریت محصولات، تصاویر و اطلاعات نمایشی در سایت',
  categories: 'سامان‌دهی محصولات در گروه‌های مختلف',
  news: 'مدیریت اخبار، مقالات و تصاویر گالری',
  factory: 'مدیریت تصاویر محیط و فرآیندهای کارخانه',
  messages: 'پیگیری درخواست‌ها و پیام‌های ارسال‌شده از فرم تماس',
  settings: 'مدیریت اطلاعات هویتی و راه‌های ارتباطی وب‌سایت',
};
