import {
  // ChevronLeft,
  // CircleHelp,
  MoreHorizontal,
  // Wheat,
  X,
} from "lucide-react";
import type { NavigationItem, PageId } from "../../types";
import { money } from "../../utils/format";
import { useAdminData } from "../../modules/app/hooks/useAdminData";

interface SidebarProps {
  items: NavigationItem[];
  page: PageId;
  unread: number;
  collapsed: boolean;
  open: boolean;
  onNavigate: (page: PageId) => void;
  onClose: () => void;
}

const NAV_GROUPS = ["اصلی", "مدیریت محتوا", "ارتباط با مخاطبان", "سیستم"];

export default function Sidebar({
  items,
  page,
  unread,
  collapsed,
  open,
  onNavigate,
  onClose,
}: SidebarProps) {
  const {
    data: { settings },
  } = useAdminData();

  console.log("settings:", settings);
  console.log("logo url:", settings.logo);

  return (
    <aside
      className={`sidebar ${open ? "sidebar-open" : ""} ${collapsed ? "sidebar-collapsed" : ""}`}
    >
      <div className="brand-area">
        <div className="brand-mark">
          <img
            src={settings.logo || "/assets/brand-logo.png"}
            alt="لوگوی آقامحمدزاده"
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
          {/* <Wheat className="brand-fallback" size={24} /> */}
        </div>
        {!collapsed && (
          <div className="brand-copy">
            <strong>آقامحمدزاده</strong>
            <span>پنل مدیریت وب‌سایت</span>
          </div>
        )}
        <button
          type="button"
          className="icon-btn sidebar-close"
          onClick={onClose}
          aria-label="بستن منو"
        >
          <X size={18} />
        </button>
      </div>
      <div className="sidebar-divider" />
      <nav className="nav-scroll" aria-label="ناوبری اصلی">
        {NAV_GROUPS.map((group) => (
          <div className="nav-group" key={group}>
            {!collapsed && <div className="nav-caption">{group}</div>}
            {items
              .filter((item) => item.group === group)
              .map(({ id, label, icon: Icon }) => (
                <button
                  type="button"
                  key={id}
                  className={`nav-link ${page === id ? "active" : ""}`}
                  onClick={() => onNavigate(id)}
                  title={collapsed ? label : undefined}
                  aria-current={page === id ? "page" : undefined}
                >
                  <span className="nav-icon">
                    <Icon size={18} />
                  </span>
                  {!collapsed && <span className="nav-label">{label}</span>}
                  {!collapsed && id === "messages" && unread > 0 && (
                    <span className="nav-count">{money(unread)}</span>
                  )}
                  {page === id && <span className="active-edge" />}
                </button>
              ))}
          </div>
        ))}
      </nav>
      {!collapsed && (
        <div className="sidebar-bottom">
          {/* <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={17} />
            </div>
            <div>
              <strong>نیاز به راهنمایی دارید؟</strong>
              <span>راهنمای مدیریت سایت</span>
            </div>
            <ChevronLeft size={15} />
          </div> */}
          <div className="profile-row">
            <div className="avatar admin-avatar">م</div>
            <div className="profile-info">
              <strong>مدیر سایت</strong>
              <span>مدیر کل</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="گزینه‌های مدیر"
            >
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
