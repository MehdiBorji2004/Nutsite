import { useMemo, useState } from "react";
import { Package, Pencil, RefreshCw, Search, Star, Trash2 } from "lucide-react";
import type { AdminData, Product } from "../../../types";
import { money } from "../../../utils/format";
import { matchesSearch } from "../../../utils/search";
import { EmptyState, SectionCard, TableFoot } from "../../../components/ui";

interface ProductsProps {
  data: AdminData;
  search: string;
  openEdit: (section: "products", item: Product) => void;
  removeItem: (section: "products", id: number) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export default function Products({
  data,
  search,
  openEdit,
  removeItem,
  loading,
  error,
  onRetry,
}: ProductsProps) {
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [category, setCategory] = useState("all");
  const rows = useMemo(
    () =>
      data.products.filter(
        (product) =>
          matchesSearch(
            [product.name, product.shortDesc, product.fullDesc],
            search,
          ) &&
          (status === "all" ||
            (status === "active" ? product.active : !product.active)) &&
          (category === "all" || String(product.categoryId) === category),
      ),
    [category, data.products, search, status],
  );

  return (
    <>
      {loading && (
        <div className="empty-state" role="status">
          در حال دریافت محصولات و دسته‌بندی‌ها از دیتابیس...
        </div>
      )}
      {error && (
        <div className="empty-state" role="alert">
          <b>دریافت اطلاعات ناموفق بود.</b>
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onRetry}
          >
            <RefreshCw size={14} /> تلاش مجدد
          </button>
        </div>
      )}
      {!loading && !error && (
        <>
          <div className="content-summary">
            <div>
              <b>{money(data.products.length)} محصول</b>
              <span>در مجموع ثبت شده است</span>
            </div>
            <div className="summary-chips">
              <span>
                <i className="green-dot" />
                {money(
                  data.products.filter((product) => product.active).length,
                )}{" "}
                فعال
              </span>
              <span>
                <i className="gray-dot" />
                {money(
                  data.products.filter((product) => !product.active).length,
                )}{" "}
                غیرفعال
              </span>
              <span>
                <Star size={13} />
                {money(
                  data.products.filter((product) => product.featured).length,
                )}{" "}
                منتخب
              </span>
            </div>
          </div>
          <SectionCard className="table-card">
            <div className="table-toolbar">
              <div className="table-search">
                <Search size={17} />
                <input
                  value={search}
                  readOnly
                  placeholder="جستجو در محصولات..."
                  aria-label="عبارت جستجوی محصولات"
                />
              </div>
              <div className="toolbar-actions">
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  aria-label="فیلتر دسته‌بندی"
                >
                  <option value="all">همه دسته‌بندی‌ها</option>
                  {data.categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as typeof status)
                  }
                  aria-label="فیلتر وضعیت"
                >
                  <option value="all">همه وضعیت‌ها</option>
                  <option value="active">فعال</option>
                  <option value="inactive">غیرفعال</option>
                </select>
              </div>
            </div>
            <div className="table-responsive">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>دسته‌بندی</th>
                    <th>وضعیت</th>
                    <th>نمایش ویژه</th>
                    <th>تاریخ ثبت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((product, index) => (
                    <tr key={product.id}>
                      <td>
                        <div className="table-product">
                          <div className={`product-thumb thumb-${index % 4}`}>
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <Package size={20} />
                            )}
                          </div>
                          <div>
                            <b>{product.name}</b>
                            <small>
                              {product.shortDesc || "بدون توضیحات کوتاه"}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="category-label">
                          {data.categories.find(
                            (item) => item.id === product.categoryId,
                          )?.name || "—"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status ${product.active ? "success" : "muted"}`}
                        >
                          <i />
                          {product.active ? "فعال" : "غیرفعال"}
                        </span>
                      </td>
                      <td>
                        {product.featured ? (
                          <span className="featured-label">
                            <Star size={13} fill="currentColor" />
                            منتخب
                          </span>
                        ) : (
                          <span className="muted-text">—</span>
                        )}
                      </td>
                      <td className="date-cell">{product.createdAt}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            title="ویرایش"
                            aria-label={`ویرایش ${product.name}`}
                            onClick={() => openEdit("products", product)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger-hover"
                            title="حذف"
                            aria-label={`حذف ${product.name}`}
                            onClick={() => removeItem("products", product.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && (
                <EmptyState
                  title="محصولی پیدا نشد"
                  text="عبارت جستجو یا فیلترها را تغییر دهید."
                />
              )}
            </div>
            <TableFoot count={rows.length} />
          </SectionCard>
        </>
      )}
    </>
  );
}
