import { useEffect, useRef } from "react";
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  Menu,
  // , Search
} from "lucide-react";
import type { ContactMessage, PageId } from "../../types";
import { money } from "../../utils/format";

interface TopbarProps {
  pageTitle: string;
  search: string;
  onSearch: (value: string) => void;
  unread: number;
  noticeOpen: boolean;
  onToggleNotice: () => void;
  messages: ContactMessage[];
  onNavigate: (page: PageId) => void;
  onOpenMobileMenu: () => void;
  onToggleCollapsed: () => void;
}

export default function Topbar({
  pageTitle,
  // search,
  // onSearch,
  unread,
  noticeOpen,
  onToggleNotice,
  messages,
  onNavigate,
  onOpenMobileMenu,
  onToggleCollapsed,
}: TopbarProps) {
  const unreadMessages = messages
    .filter((message) => !message.read)
    .slice(0, 3);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-right">
        <button
          type="button"
          className="icon-btn mobile-menu"
          onClick={onOpenMobileMenu}
          aria-label="باز کردن منو"
        >
          <Menu size={21} />
        </button>
        <button
          type="button"
          className="icon-btn collapse-btn"
          onClick={onToggleCollapsed}
          aria-label="جمع یا باز کردن نوار کناری"
        >
          <Menu size={20} />
        </button>
        <div className="breadcrumb">
          <span>پنل مدیریت</span>
          <ChevronLeft size={14} />
          <strong>{pageTitle}</strong>
        </div>
      </div>
      <div className="topbar-left">
        {/* <div className="top-search">
          <Search size={17} />
          <input
            ref={searchInputRef}
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="جستجو در این بخش..."
            aria-label="جستجو در بخش جاری"
          />
          <kbd>⌘ K</kbd>
        </div> */}
        <div className="top-actions">
          <button
            type="button"
            className={`icon-btn notification-btn ${noticeOpen ? "pressed" : ""}`}
            onClick={onToggleNotice}
            aria-label="اعلان‌ها"
            aria-expanded={noticeOpen}
          >
            <Bell size={19} />
            {unread > 0 && <i />}
          </button>
          <div className="top-divider" />
          <div className="top-user">
            <div className="avatar">م</div>
            <div className="top-user-copy">
              <strong>مدیر سایت</strong>
              <span>خوش آمدید</span>
            </div>
            <ChevronDown size={15} />
          </div>
        </div>
      </div>
      {noticeOpen && (
        <div
          className="notification-pop"
          role="dialog"
          aria-label="اعلان‌های جدید"
        >
          <div className="pop-head">
            <strong>اعلان‌ها</strong>
            <span>{money(unread)} پیام خوانده‌نشده</span>
          </div>
          {unreadMessages.map((message) => (
            <button
              type="button"
              className="notification-item"
              key={message.id}
              onClick={() => {
                onNavigate("messages");
                onToggleNotice();
              }}
            >
              <span className="notification-dot" />
              <span>
                <b>{message.name}</b>
                <small>
                  {message.message.slice(0, 48)}
                  {message.message.length > 48 ? "…" : ""}
                </small>
              </span>
            </button>
          ))}
          {unread === 0 && (
            <p className="empty-small">اعلان جدیدی وجود ندارد.</p>
          )}
        </div>
      )}
    </header>
  );
}
