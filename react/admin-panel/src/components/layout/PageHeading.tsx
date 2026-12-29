import {
  // Download,
  Plus,
} from "lucide-react";
import type { PageId } from "../../types";

const CREATE_LABELS: Partial<Record<PageId, string>> = {
  products: "افزودن محصول",
  categories: "دسته‌بندی جدید",
  news: "افزودن خبر",
  factory: "افزودن تصویر",
};

interface PageHeadingProps {
  page: PageId;
  title: string;
  description: string;
  onCreate: () => void;
  onNotify: (message: string) => void;
}

export default function PageHeading({
  page,
  title,
  description,
  onCreate,
  // onNotify,
}: PageHeadingProps) {
  const createLabel = CREATE_LABELS[page];

  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span />
          مدیریت وب‌سایت
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">
        {createLabel && (
          <button type="button" className="btn btn-primary" onClick={onCreate}>
            <Plus size={17} />
            {createLabel}
          </button>
        )}
        {/* {page === "dashboard" && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() =>
              onNotify(
                "گزارش نمایشی آماده دانلود نیست؛ اتصال API در مرحله بعد انجام می‌شود.",
              )
            }
          >
            <Download size={16} />
            دریافت گزارش
          </button>
        )} */}
      </div>
    </div>
  );
}
