import {
  Activity,
  ArrowUpLeft,
  CalendarDays,
  // ChevronDown,
  ChevronLeft,
  Layers3,
  MessageSquareText,
  Newspaper,
  Package,
  Sparkles,
  TrendingUp,
  // Wheat,
  ImagePlus,
} from "lucide-react";
import type { AdminData, PageId } from "../../../types";
import { money } from "../../../utils/format";
import { CardTitle, SectionCard, StatCard } from "../../../components/ui";
import type { DashboardSummary } from "../../../services/site.service";

interface DashboardProps {
  data: AdminData;
  choosePage: (page: PageId) => void;
  unreadMessageCount: number;
  summary: DashboardSummary;
}

export default function Dashboard({
  data,
  choosePage,
  unreadMessageCount,
  summary,
}: DashboardProps) {
  const publishedNews = summary.published_news;
  const activeProducts = summary.active_products;
  const unreadMessages = unreadMessageCount;
  const totalContent = summary.products + summary.news + summary.categories;
  const categoryCounts = data.categories.map((category) => ({
    id: category.id,
    name: category.name,
    count: data.products.filter((product) => product.categoryId === category.id)
      .length,
  }));
  const maxCategoryCount = Math.max(
    1,
    ...categoryCounts.map((category) => category.count),
  );
  const quickLinks: Array<{
    id: PageId;
    icon: typeof Package;
    title: string;
    desc: string;
    tone: string;
  }> = [
    {
      id: "products",
      icon: Package,
      title: "افزودن محصول",
      desc: "ثبت محصول جدید در سایت",
      tone: "gold",
    },
    {
      id: "news",
      icon: Newspaper,
      title: "ثبت خبر جدید",
      desc: "انتشار مقاله و اخبار",
      tone: "peach",
    },
    {
      id: "factory",
      icon: ImagePlus,
      title: "بارگذاری تصویر",
      desc: "به‌روزرسانی گالری کارخانه",
      tone: "olive",
    },
    {
      id: "messages",
      icon: MessageSquareText,
      title: "بررسی پیام‌ها",
      desc: `${money(unreadMessages)} پیام خوانده‌نشده`,
      tone: "rose",
    },
  ];

  return (
    <>
      <section className="welcome-banner">
        <div className="welcome-content">
          <div className="welcome-tag">
            <Sparkles size={13} /> خوش آمدید، مدیر عزیز
          </div>
          <h2>به فضای مدیریت وب‌سایت خوش آمدید</h2>
          <p>
            از اینجا می‌توانید محتوای سایت را مدیریت کنید و از وضعیت فعلی آن
            مطلع شوید.
          </p>
          <div className="welcome-meta">
            <span>
              <CalendarDays size={14} /> نمای کلی اطلاعات ثبت‌شده
            </span>
            <span>
              <Activity size={14} /> آمار زنده از دیتابیس
            </span>
          </div>
        </div>
        <div className="welcome-art">
          <div className="art-circle circle-one" />
          <div className="art-circle circle-two" />
          <div className="art-box">
            <img
              src="/assets/brand-logo.png"
              alt="لوگوی آقامحمدزاده"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
            {/* <Wheat size={54} /> */}
            <span>تازگی و اصالت</span>
          </div>
          <div className="art-leaf leaf-one">✦</div>
          <div className="art-leaf leaf-two">✧</div>
        </div>
      </section>

      <div className="stats-grid">
        <StatCard
          icon={Package}
          label="کل محصولات"
          value={money(summary.products)}
          change="ثبت‌شده"
          detail={`${money(activeProducts)} محصول فعال`}
        />
        <StatCard
          icon={Layers3}
          label="دسته‌بندی‌ها"
          value={money(summary.categories)}
          change="ساختار محتوا"
          detail={`${money(summary.active_categories)} دسته فعال`}
          tone="olive"
        />
        <StatCard
          icon={Newspaper}
          label="اخبار منتشرشده"
          value={money(publishedNews)}
          change="وضعیت انتشار"
          detail={`${money(summary.news - publishedNews)} پیش‌نویس`}
          tone="peach"
        />
        <StatCard
          icon={MessageSquareText}
          label="پیام‌های جدید"
          value={money(unreadMessages)}
          change="نیازمند بررسی"
          detail="پیام خوانده‌نشده"
          tone="rose"
        />
        <StatCard
          icon={ImagePlus}
          label="تصاویر کارخانه"
          value={money(summary.factory_images)}
          change="گالری سایت"
          detail={`${money(summary.active_factory_images)} تصویر فعال`}
          tone="olive"
        />
      </div>

      <div className="dashboard-grid">
        <SectionCard className="chart-card">
          <CardTitle
            title="محصولات بر اساس دسته‌بندی"
            subtitle="توزیع فعلی محصولات ثبت‌شده"
            // action={
            //   <span className="period-pill">
            //     نمای فعلی <ChevronDown size={13} />
            //   </span>
            // }
          />
          <div className="chart-summary">
            <strong>{money(totalContent)}</strong>
            <span>مجموع آیتم‌های محتوایی</span>
            <em>
              <TrendingUp size={13} /> آمار فعلی پنل
            </em>
          </div>
          <div className="bar-chart category-bars">
            <div className="chart-y">
              <span>{money(maxCategoryCount)}</span>
              <span>{money(Math.ceil(maxCategoryCount * 0.75))}</span>
              <span>{money(Math.ceil(maxCategoryCount * 0.5))}</span>
              <span>{money(Math.ceil(maxCategoryCount * 0.25))}</span>
              <span>۰</span>
            </div>
            <div className="chart-bars">
              {categoryCounts.map((category, index) => (
                <div
                  className="bar-col"
                  key={category.id}
                  title={`${category.name}: ${category.count}`}
                >
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${index === 0 ? "highlight" : ""}`}
                      style={{
                        height: `${(category.count / maxCategoryCount) * 100}%`,
                      }}
                    />
                  </div>
                  <span>
                    {category.name.length > 7
                      ? `${category.name.slice(0, 7)}…`
                      : category.name}
                  </span>
                </div>
              ))}
              {categoryCounts.length === 0 && (
                <p className="empty-small">هنوز دسته‌بندی‌ای ثبت نشده است.</p>
              )}
            </div>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot gold-dot" />
              تعداد محصولات
            </span>
            <span>
              <i className="legend-dot pale-dot" />
              بر اساس داده‌های فعلی
            </span>
          </div>
        </SectionCard>
        <SectionCard className="quick-card">
          <CardTitle title="دسترسی سریع" subtitle="مدیریت بخش‌های پرکاربرد" />
          <div className="quick-list">
            {quickLinks.map(({ id, icon: Icon, title, desc, tone }) => (
              <button
                type="button"
                className="quick-item"
                key={id}
                onClick={() => choosePage(id)}
              >
                <span className={`quick-icon ${tone}`}>
                  <Icon size={18} />
                </span>
                <span className="quick-copy">
                  <b>{title}</b>
                  <small>{desc}</small>
                </span>
                <ChevronLeft size={16} />
              </button>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="dashboard-grid lower-grid">
        <SectionCard>
          <CardTitle
            title="آخرین محصولات"
            subtitle="محصولات ثبت‌شده در وب‌سایت"
            action={
              <button
                type="button"
                className="text-action"
                onClick={() => choosePage("products")}
              >
                مشاهده همه <ArrowUpLeft size={14} />
              </button>
            }
          />
          <div className="mini-table">
            {data.products.slice(0, 4).map((product, index) => (
              <div className="mini-row" key={product.id}>
                <div className={`product-thumb thumb-${index % 4}`}>
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />
                  ) : (
                    <Package size={19} />
                  )}
                </div>
                <div className="mini-main">
                  <b>{product.name}</b>
                  <small>
                    {data.categories.find(
                      (category) => category.id === product.categoryId,
                    )?.name || "بدون دسته‌بندی"}
                  </small>
                </div>
                <span
                  className={`status ${product.active ? "success" : "muted"}`}
                >
                  {product.active ? "فعال" : "غیرفعال"}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => choosePage("products")}
                  aria-label={`مشاهده ${product.name}`}
                >
                  <ChevronLeft size={16} />
                </button>
              </div>
            ))}
            {data.products.length === 0 && (
              <p className="empty-small">محصولی ثبت نشده است.</p>
            )}
          </div>
        </SectionCard>
        <SectionCard>
          <CardTitle
            title="پیام‌های اخیر"
            subtitle="آخرین ارتباط‌های ثبت‌شده"
            action={
              <button
                type="button"
                className="text-action"
                onClick={() => choosePage("messages")}
              >
                مشاهده همه <ArrowUpLeft size={14} />
              </button>
            }
          />
          <div className="recent-messages">
            {data.messages.slice(0, 3).map((message) => (
              <div className="recent-message" key={message.id}>
                <div className="avatar message-avatar">
                  {message.name.slice(0, 1)}
                </div>
                <div className="recent-copy">
                  <b>{message.name}</b>
                  <p>{message.message}</p>
                  <small>{message.date}</small>
                </div>
                {!message.read && <i className="unread-dot" />}
              </div>
            ))}
            {data.messages.length === 0 && (
              <p className="empty-small">پیامی دریافت نشده است.</p>
            )}
          </div>
        </SectionCard>
      </div>
    </>
  );
}
