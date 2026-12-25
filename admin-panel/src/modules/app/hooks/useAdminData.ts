import { useCallback, useEffect, useState } from "react";
import { seed } from "../../../data/seed";
import type { AdminData } from "../../../types";
import { readStoredAdminData, writeStoredData } from "../../../utils/storage";
import {
  deleteMessage,
  getMessageSummary,
  getMessages,
  markMessageAsRead,
} from "../../../services/message.service";
import {
  createNews,
  deleteNews,
  getNews,
  updateNews,
} from "../../../services/news.service";
import type { NewsDraft } from "../../../services/news.service";
import type { Category, FactoryImage, NewsItem, Product } from "../../../types";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getCategories,
  getProducts,
  updateCategory,
  updateProduct,
} from "../../../services/catalog.service";
import type {
  CategoryDraft,
  ProductDraft,
} from "../../../services/catalog.service";
import type { MessageSummary } from "../../../services/message.service";
import {
  createFactoryImage,
  deleteFactoryImage,
  getDashboardSummary,
  getFactoryImages,
  getSiteSettings,
  saveSiteSettings,
  updateFactoryImage,
  type DashboardSummary,
} from "../../../services/site.service";

export type UpdateAdminData = <K extends keyof AdminData>(
  key: K,
  value: AdminData[K],
) => void;

const EMPTY_SUMMARY: MessageSummary = { total: 0, unread: 0, read: 0 };
const MESSAGE_PAGE_SIZE = 100;
const EMPTY_DASHBOARD: DashboardSummary = {
  products: 0,
  active_products: 0,
  categories: 0,
  active_categories: 0,
  news: 0,
  published_news: 0,
  messages: 0,
  unread_messages: 0,
  factory_images: 0,
  active_factory_images: 0,
};

export function useAdminData() {
  const [data, setData] = useState<AdminData>(() => ({
    ...readStoredAdminData(seed),
    categories: [],
    products: [],
    messages: [],
    news: [],
  }));
  const [persistenceAvailable, setPersistenceAvailable] = useState(true);
  const [messageSummary, setMessageSummary] =
    useState<MessageSummary>(EMPTY_SUMMARY);
  const [notificationMessages, setNotificationMessages] = useState<
    AdminData["messages"]
  >([]);
  const [messagePage, setMessagePage] = useState(1);
  const [messageCount, setMessageCount] = useState(0);
  const [messageQuery, setMessageQuery] = useState<{
    search: string;
    filter: "all" | "unread" | "read";
  }>({ search: "", filter: "all" });
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [dashboardSummary, setDashboardSummary] =
    useState<DashboardSummary>(EMPTY_DASHBOARD);
  const [factoryLoading, setFactoryLoading] = useState(true);
  const [factoryError, setFactoryError] = useState<string | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const loadMessages = useCallback(
    async (
      page: number,
      search = "",
      filter: "all" | "unread" | "read" = "all",
    ) => {
      setMessagesLoading(true);
      setMessagesError(null);
      try {
        const [messageResponse, summary, unreadPreview] = await Promise.all([
          getMessages(page, MESSAGE_PAGE_SIZE, search, filter),
          getMessageSummary(),
          getMessages(1, 3, "", "unread"),
        ]);
        setData((current) => ({ ...current, messages: messageResponse.items }));
        setMessageCount(messageResponse.count);
        setMessageSummary(summary);
        setNotificationMessages(unreadPreview.items);
        setMessageQuery({ search, filter });
        setMessagePage(page);
      } catch (error) {
        setMessagesError(
          error instanceof Error ? error.message : "دریافت پیام‌ها ناموفق بود.",
        );
      } finally {
        setMessagesLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadMessages(1, "", "all");
  }, [loadMessages]);

  const loadNews = useCallback(async () => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const items = await getNews();
      setData((current) => ({ ...current, news: items }));
    } catch (error) {
      setNewsError(
        error instanceof Error ? error.message : "دریافت اخبار ناموفق بود.",
      );
    } finally {
      setNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNews();
  }, [loadNews]);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const [categories, products] = await Promise.all([
        getCategories(),
        getProducts(),
      ]);
      setData((current) => ({ ...current, categories, products }));
    } catch (error) {
      setCatalogError(
        error instanceof Error
          ? error.message
          : "دریافت محصولات و دسته‌بندی‌ها ناموفق بود.",
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const loadFactory = useCallback(async () => {
    setFactoryLoading(true);
    setFactoryError(null);
    try {
      const factory = await getFactoryImages();
      setData((current) => ({ ...current, factory }));
    } catch (error) {
      setFactoryError(
        error instanceof Error
          ? error.message
          : "دریافت تصاویر کارخانه ناموفق بود.",
      );
    } finally {
      setFactoryLoading(false);
    }
  }, []);
  useEffect(() => {
    void loadFactory();
  }, [loadFactory]);

  const loadSettings = useCallback(async () => {
    setSettingsLoading(true);
    setSettingsError(null);
    try {
      const settings = await getSiteSettings();
      setData((current) => ({ ...current, settings }));
    } catch (error) {
      setSettingsError(
        error instanceof Error
          ? error.message
          : "دریافت تنظیمات سایت ناموفق بود.",
      );
    } finally {
      setSettingsLoading(false);
    }
  }, []);
  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const loadDashboardSummary = useCallback(async () => {
    try {
      setDashboardSummary(await getDashboardSummary());
    } catch {
      /* Dashboard keeps its loaded list counts when summary is unavailable. */
    }
  }, []);
  useEffect(() => {
    void loadDashboardSummary();
  }, [loadDashboardSummary]);

  const saveFactory = useCallback(
    async (item: Omit<FactoryImage, "id"> | FactoryImage) => {
      const id = (item as FactoryImage).id;
      const saved = id
        ? await updateFactoryImage(item as FactoryImage)
        : await createFactoryImage(item as Omit<FactoryImage, "id">);
      setData((current) => ({
        ...current,
        factory: id
          ? current.factory.map((entry) =>
              entry.id === saved.id ? saved : entry,
            )
          : [saved, ...current.factory],
      }));
      await loadDashboardSummary();
      return saved;
    },
    [loadDashboardSummary],
  );
  const removeFactory = useCallback(
    async (id: number) => {
      await deleteFactoryImage(id);
      setData((current) => ({
        ...current,
        factory: current.factory.filter((item) => item.id !== id),
      }));
      await loadDashboardSummary();
    },
    [loadDashboardSummary],
  );
  const persistSettings = useCallback(async (value: AdminData["settings"]) => {
    const settings = await saveSiteSettings(value);
    setData((current) => ({ ...current, settings }));
    return settings;
  }, []);

  const saveCategory = useCallback(
    async (item: CategoryDraft) => {
      const itemId = (item as { id?: number }).id;
      const isEditing = Number.isSafeInteger(itemId) && Number(itemId) > 0;
      const saved = isEditing
        ? await updateCategory(item as Category)
        : await createCategory(item);
      setData((current) => ({
        ...current,
        categories: isEditing
          ? current.categories.map((entry) =>
              entry.id === saved.id ? saved : entry,
            )
          : [...current.categories, saved],
      }));
      await loadDashboardSummary();
      return saved;
    },
    [loadDashboardSummary],
  );

  const saveProduct = useCallback(
    async (item: ProductDraft) => {
      const itemId = (item as { id?: number }).id;
      const isEditing = Number.isSafeInteger(itemId) && Number(itemId) > 0;
      const saved = isEditing
        ? await updateProduct(item as Product)
        : await createProduct(item);
      setData((current) => ({
        ...current,
        products: isEditing
          ? current.products.map((entry) =>
              entry.id === saved.id ? saved : entry,
            )
          : [saved, ...current.products],
      }));
      await loadDashboardSummary();
      return saved;
    },
    [loadDashboardSummary],
  );

  const removeCategory = useCallback(
    async (id: number) => {
      await deleteCategory(id);
      setData((current) => ({
        ...current,
        categories: current.categories.filter((item) => item.id !== id),
      }));
      await loadDashboardSummary();
    },
    [loadDashboardSummary],
  );

  const removeProduct = useCallback(
    async (id: number) => {
      await deleteProduct(id);
      setData((current) => ({
        ...current,
        products: current.products.filter((item) => item.id !== id),
      }));
      await loadDashboardSummary();
    },
    [loadDashboardSummary],
  );

  const saveNews = useCallback(
    async (item: NewsDraft) => {
      const itemId = (item as { id?: number }).id;
      const isEditing = Number.isSafeInteger(itemId) && Number(itemId) > 0;
      const saved = isEditing
        ? await updateNews(item as NewsItem)
        : await createNews(item);
      setData((current) => ({
        ...current,
        news: isEditing
          ? current.news.map((entry) => (entry.id === saved.id ? saved : entry))
          : [saved, ...current.news],
      }));
      await loadDashboardSummary();
      return saved;
    },
    [loadDashboardSummary],
  );

  const removeNews = useCallback(
    async (id: number) => {
      await deleteNews(id);
      setData((current) => ({
        ...current,
        news: current.news.filter((item) => item.id !== id),
      }));
      await loadDashboardSummary();
    },
    [loadDashboardSummary],
  );

  useEffect(() => {
    setPersistenceAvailable(
      writeStoredData({
        ...data,
        categories: [],
        products: [],
        news: [],
        messages: [],
        factory: [],
        settings: seed.settings,
      }),
    );
  }, [data]);

  const update = useCallback<UpdateAdminData>((key, value) => {
    if (key === "messages" || key === "news") return;
    setData((current) => ({ ...current, [key]: value }));
  }, []);

  const markRead = useCallback(
    async (id: number) => {
      await markMessageAsRead(id);
      const wasUnread = data.messages.some(
        (message) => message.id === id && !message.read,
      );
      setData((current) => ({
        ...current,
        messages: current.messages.map((message) =>
          message.id === id ? { ...message, read: true } : message,
        ),
      }));
      setNotificationMessages((current) =>
        current.filter((message) => message.id !== id),
      );
      if (wasUnread) {
        setMessageSummary((current) => ({
          ...current,
          unread: Math.max(0, current.unread - 1),
          read: current.read + 1,
        }));
        if (messageQuery.filter === "unread") {
          setMessageCount((current) => Math.max(0, current - 1));
          if (data.messages.length === 1 && messagePage > 1) {
            await loadMessages(
              messagePage - 1,
              messageQuery.search,
              messageQuery.filter,
            );
          }
        }
      }
    },
    [data.messages, loadMessages, messagePage, messageQuery],
  );

  const removeMessage = useCallback(
    async (id: number) => {
      await deleteMessage(id);
      setData((current) => ({
        ...current,
        messages: current.messages.filter((message) => message.id !== id),
      }));
      setNotificationMessages((current) =>
        current.filter((message) => message.id !== id),
      );
      setMessageCount((current) => Math.max(0, current - 1));
      setMessageSummary((current) => ({
        total: Math.max(0, current.total - 1),
        unread: Math.max(
          0,
          current.unread -
            (data.messages.find((message) => message.id === id)?.read ? 0 : 1),
        ),
        read: Math.max(
          0,
          current.read -
            (data.messages.find((message) => message.id === id)?.read ? 1 : 0),
        ),
      }));
      if (data.messages.length === 1 && messagePage > 1)
        await loadMessages(
          messagePage - 1,
          messageQuery.search,
          messageQuery.filter,
        );
    },
    [data.messages, loadMessages, messagePage, messageQuery],
  );

  return {
    data,
    update,
    persistenceAvailable,
    dashboardSummary,
    loadDashboardSummary,
    factoryLoading,
    factoryError,
    loadFactory,
    saveFactory,
    removeFactory,
    settingsLoading,
    settingsError,
    loadSettings,
    persistSettings,
    messageSummary,
    notificationMessages,
    messagePage,
    messagePageCount: Math.max(1, Math.ceil(messageCount / MESSAGE_PAGE_SIZE)),
    messagesLoading,
    messagesError,
    loadMessages,
    markRead,
    removeMessage,
    newsLoading,
    newsError,
    loadNews,
    saveNews,
    removeNews,
    catalogLoading,
    catalogError,
    loadCatalog,
    saveCategory,
    saveProduct,
    removeCategory,
    removeProduct,
  };
}
