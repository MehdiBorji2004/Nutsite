import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Check, LoaderCircle } from "lucide-react";
import type {
  AdminData,
  ContentSection,
  EntityBySection,
  EntityDraft,
  EntityModalState,
  PageId,
} from "./types";
import {
  NAVIGATION_ITEMS,
  PAGE_DESCRIPTIONS,
  PAGE_TITLES,
} from "./data/navigation";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import PageHeading from "./components/layout/PageHeading";
import AppFooter from "./components/layout/AppFooter";
import EntityModal from "./components/modals/EntityModal";
import { useAdminData } from "./modules/app/hooks/useAdminData";
import { useToast } from "./modules/app/hooks/useToast";

const Dashboard = lazy(
  () => import("./modules/dashboard/components/Dashboard"),
);
const Products = lazy(() => import("./modules/products/components/Products"));
const Categories = lazy(
  () => import("./modules/categories/components/Categories"),
);
const News = lazy(() => import("./modules/news/components/News"));
const Factory = lazy(() => import("./modules/factory/components/Factory"));
const Messages = lazy(() => import("./modules/messages/components/Messages"));
const SettingsPage = lazy(
  () => import("./modules/settings/components/SettingsPage"),
);

type EditableSection = ContentSection | "messages";

function LoadingFallback() {
  return (
    <div className="empty-state" role="status">
      <div>
        <LoaderCircle size={24} className="spin" />
      </div>
      <b>در حال بارگذاری بخش...</b>
    </div>
  );
}

export default function App() {
  const {
    data,
    update,
    persistenceAvailable,
    dashboardSummary,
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
    messagePageCount,
    messagesLoading,
    messagesError,
    loadMessages,
    markRead: markMessageRead,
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
  } = useAdminData();
  const { message: toast, notify } = useToast();
  const [page, setPage] = useState<PageId>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<EntityModalState | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const unread = messageSummary.unread;

  useEffect(() => {
    if (!persistenceAvailable) {
      notify(
        "ذخیره‌سازی مرورگر در دسترس نیست یا ظرفیت آن تکمیل شده؛ تغییرات فعلی ممکن است پس از بستن صفحه از بین بروند.",
      );
    }
  }, [notify, persistenceAvailable]);

  const closeModal = useCallback(() => setModal(null), []);

  const choosePage = useCallback(
    (nextPage: PageId) => {
      if (page === "messages" && nextPage !== "messages") {
        void loadMessages(1, "", "all");
      }
      setPage(nextPage);
      setSearch("");
      setSidebarOpen(false);
    },
    [loadMessages, page],
  );

  const openCreate = useCallback(() => {
    if (
      page === "products" ||
      page === "categories" ||
      page === "news" ||
      page === "factory"
    ) {
      setModal({ type: "create", section: page });
    }
  }, [page]);

  const openEdit = useCallback(
    <K extends ContentSection>(section: K, item: EntityBySection[K]) => {
      setModal({ type: "edit", section, item } as EntityModalState);
    },
    [],
  );

  const removeItem = useCallback(
    (section: EditableSection, id: number) => {
      if (
        section === "categories" &&
        data.products.some((product) => product.categoryId === id)
      ) {
        notify(
          "این دسته‌بندی به محصولات متصل است؛ ابتدا دسته‌بندی محصولات را تغییر دهید.",
        );
        return;
      }
      const confirmation =
        section === "factory"
          ? "از حذف دائمی این تصویر از دیتابیس اطمینان دارید؟"
          : section === "messages"
            ? "از حذف دائمی این پیام از دیتابیس اطمینان دارید؟"
            : section === "news"
              ? "از حذف دائمی این خبر از دیتابیس اطمینان دارید؟"
              : section === "products"
                ? "از حذف دائمی این محصول از دیتابیس اطمینان دارید؟"
                : "از حذف دائمی این دسته‌بندی از دیتابیس اطمینان دارید؟";
      if (!window.confirm(confirmation)) return;

      if (section === "messages") {
        void removeMessage(id)
          .then(() => notify("پیام با موفقیت حذف شد."))
          .catch((error: unknown) =>
            notify(
              error instanceof Error ? error.message : "حذف پیام انجام نشد.",
            ),
          );
        return;
      }
      if (section === "news") {
        void removeNews(id)
          .then(() => notify("خبر با موفقیت از دیتابیس حذف شد."))
          .catch((error: unknown) =>
            notify(
              error instanceof Error ? error.message : "حذف خبر انجام نشد.",
            ),
          );
        return;
      }
      if (section === "products") {
        void removeProduct(id)
          .then(() => notify("محصول با موفقیت از دیتابیس حذف شد."))
          .catch((error: unknown) =>
            notify(
              error instanceof Error ? error.message : "حذف محصول انجام نشد.",
            ),
          );
        return;
      }
      if (section === "factory") {
        void removeFactory(id)
          .then(() => notify("تصویر با موفقیت حذف شد."))
          .catch((error: unknown) =>
            notify(
              error instanceof Error ? error.message : "حذف تصویر ناموفق بود.",
            ),
          );
        return;
      }
      if (section === "categories") {
        void removeCategory(id)
          .then(() => notify("دسته‌بندی با موفقیت از دیتابیس حذف شد."))
          .catch((error: unknown) =>
            notify(
              error instanceof Error
                ? error.message
                : "حذف دسته‌بندی انجام نشد.",
            ),
          );
      }
    },
    [
      data,
      notify,
      removeMessage,
      removeNews,
      removeProduct,
      removeCategory,
      removeFactory,
    ],
  );

  const markRead = useCallback(
    (id: number) => {
      void markMessageRead(id)
        .then(() => notify("پیام به‌عنوان خوانده‌شده علامت‌گذاری شد."))
        .catch((error: unknown) =>
          notify(
            error instanceof Error
              ? error.message
              : "به‌روزرسانی پیام انجام نشد.",
          ),
        );
    },
    [markMessageRead, notify],
  );

  const changeMessagePage = useCallback(
    (nextPage: number, query: string, filter: "all" | "unread" | "read") => {
      void loadMessages(nextPage, query, filter);
    },
    [loadMessages],
  );

  const changeMessageQuery = useCallback(
    (query: string, filter: "all" | "unread" | "read") => {
      void loadMessages(1, query, filter);
    },
    [loadMessages],
  );

  const retryMessages = useCallback(
    (currentPage: number, query: string, filter: "all" | "unread" | "read") => {
      void loadMessages(currentPage, query, filter);
    },
    [loadMessages],
  );

  const saveEntity = useCallback(
    async (section: ContentSection, item: EntityDraft) => {
      if (section === "factory") {
        try {
          const candidateId = (item as { id?: number }).id;
          const isEditing =
            Number.isSafeInteger(candidateId) && Number(candidateId) > 0;
          await saveFactory(item as Parameters<typeof saveFactory>[0]);
          setModal(null);
          notify(
            isEditing
              ? "تصویر کارخانه به‌روزرسانی شد."
              : "تصویر کارخانه در دیتابیس ثبت شد.",
          );
        } catch (error) {
          notify(
            error instanceof Error ? error.message : "ذخیره تصویر ناموفق بود.",
          );
        }
        return;
      }
      if (section === "news") {
        try {
          const candidateId = (item as { id?: number }).id;
          const isEditing =
            Number.isSafeInteger(candidateId) && Number(candidateId) > 0;
          await saveNews(item as Parameters<typeof saveNews>[0]);
          setModal(null);
          notify(
            isEditing
              ? "خبر با موفقیت در دیتابیس به‌روزرسانی شد."
              : "خبر جدید با موفقیت در دیتابیس ثبت شد.",
          );
        } catch (error) {
          notify(
            error instanceof Error ? error.message : "ذخیره خبر ناموفق بود.",
          );
        }
        return;
      }

      if (section === "products" || section === "categories") {
        const candidateId = (item as { id?: number }).id;
        const isEditing =
          Number.isSafeInteger(candidateId) && Number(candidateId) > 0;
        try {
          if (section === "products")
            await saveProduct(item as Parameters<typeof saveProduct>[0]);
          else await saveCategory(item as Parameters<typeof saveCategory>[0]);
          setModal(null);
          notify(
            section === "products"
              ? isEditing
                ? "محصول با موفقیت در دیتابیس به‌روزرسانی شد."
                : "محصول جدید در دیتابیس ثبت شد."
              : isEditing
                ? "دسته‌بندی با موفقیت در دیتابیس به‌روزرسانی شد."
                : "دسته‌بندی جدید در دیتابیس ثبت شد.",
          );
        } catch (error) {
          notify(
            error instanceof Error
              ? error.message
              : "ذخیره اطلاعات ناموفق بود.",
          );
        }
        return;
      }

      const currentItems = data[section] as Array<{ id: number }>;
      const candidateId = (item as { id?: number }).id;
      const incomingId =
        Number.isSafeInteger(candidateId) && Number(candidateId) > 0
          ? Number(candidateId)
          : null;
      const id =
        incomingId ?? Math.max(0, ...currentItems.map((entry) => entry.id)) + 1;
      const nextItem = { ...item, id } as EntityBySection[typeof section];
      const exists = currentItems.some((entry) => entry.id === id);
      const nextItems = exists
        ? currentItems.map((entry) => (entry.id === id ? nextItem : entry))
        : [nextItem, ...currentItems];

      update(section, nextItems as AdminData[typeof section]);
      setModal(null);
      notify(
        exists
          ? "تغییرات با موفقیت ذخیره شد."
          : "مورد جدید با موفقیت ایجاد شد.",
      );
    },
    [data, notify, saveNews, saveProduct, saveCategory, saveFactory, update],
  );

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return (
          <Dashboard
            data={data}
            choosePage={choosePage}
            unreadMessageCount={messageSummary.unread}
            summary={dashboardSummary}
          />
        );
      case "products":
        return (
          <Products
            data={data}
            search={search}
            openEdit={openEdit}
            removeItem={removeItem}
            loading={catalogLoading}
            error={catalogError}
            onRetry={loadCatalog}
          />
        );
      case "categories":
        return (
          <Categories
            data={data}
            search={search}
            openEdit={openEdit}
            removeItem={removeItem}
            loading={catalogLoading}
            error={catalogError}
            onRetry={loadCatalog}
          />
        );
      case "news":
        return (
          <News
            data={data}
            search={search}
            openEdit={openEdit}
            removeItem={removeItem}
            loading={newsLoading}
            error={newsError}
            onRetry={loadNews}
          />
        );
      case "factory":
        return (
          <Factory
            data={data}
            openEdit={openEdit}
            removeItem={removeItem}
            loading={factoryLoading}
            error={factoryError}
            onRetry={loadFactory}
          />
        );
      case "messages":
        return (
          <Messages
            data={data}
            search={search}
            markRead={markRead}
            removeItem={removeItem}
            summary={messageSummary}
            loading={messagesLoading}
            error={messagesError}
            page={messagePage}
            pageCount={messagePageCount}
            onPageChange={changeMessagePage}
            onQueryChange={changeMessageQuery}
            onRetry={retryMessages}
          />
        );
      case "settings":
        return (
          <SettingsPage
            settings={data.settings}
            update={persistSettings}
            notify={notify}
            loading={settingsLoading}
            error={settingsError}
            onRetry={loadSettings}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell" dir="rtl">
      {sidebarOpen && (
        <button
          type="button"
          className="mobile-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-label="بستن منو"
        />
      )}
      <Sidebar
        items={NAVIGATION_ITEMS}
        page={page}
        unread={unread}
        collapsed={collapsed}
        open={sidebarOpen}
        brand_logo={data.settings.logo}
        onNavigate={choosePage}
        onClose={() => setSidebarOpen(false)}
      />
      <main className={`main-area ${collapsed ? "main-expanded" : ""}`}>
        <Topbar
          pageTitle={PAGE_TITLES[page]}
          search={search}
          onSearch={setSearch}
          unread={unread}
          noticeOpen={noticeOpen}
          onToggleNotice={() => setNoticeOpen((current) => !current)}
          messages={notificationMessages}
          onNavigate={choosePage}
          onOpenMobileMenu={() => setSidebarOpen(true)}
          onToggleCollapsed={() => setCollapsed((current) => !current)}
        />
        <div className="page-wrap">
          <PageHeading
            page={page}
            title={PAGE_TITLES[page]}
            description={PAGE_DESCRIPTIONS[page]}
            onCreate={openCreate}
            onNotify={notify}
          />
          <Suspense fallback={<LoadingFallback />}>{renderPage()}</Suspense>
          <AppFooter />
        </div>
      </main>
      {modal && (
        <EntityModal
          modal={modal}
          data={data}
          onClose={closeModal}
          onSave={saveEntity}
          onError={notify}
        />
      )}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>
            <Check size={16} />
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}
