import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  CheckCheck,
  ImagePlus,
  Instagram,
  MapPin,
  Phone,
  Save,
  Settings,
  Sparkles,
  Upload,
} from "lucide-react";
import type { SiteSettings } from "../../../types";
import { processImage } from "../../../utils/image";
import { normalizeInstagramUrl } from "../../../utils/urls";
import { CardTitle, SectionCard } from "../../../components/ui";

interface SettingsPageProps {
  settings: SiteSettings;
  update: (value: SiteSettings) => Promise<SiteSettings>;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  notify: (message: string) => void;
}

export default function SettingsPage({
  settings,
  update,
  notify,
  loading = false,
  error,
  onRetry,
}: SettingsPageProps) {
  const [form, setForm] = useState(settings);
  const [logoProcessing, setLogoProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setForm(settings), [settings]);

  const change = <K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleLogo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setLogoProcessing(true);
    try {
      change("logo", await processImage(file));
      notify("لوگو آماده ذخیره است.");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "پردازش لوگو ناموفق بود.",
      );
    } finally {
      setLogoProcessing(false);
    }
  };

  const save = () => {
    const instagram = normalizeInstagramUrl(form.instagram);
    if (instagram === null)
      return notify(
        "لینک اینستاگرام باید یک آدرس معتبر HTTPS از دامنه instagram.com باشد.",
      );
    if (!form.brandName.trim()) return notify("نام کسب‌وکار را وارد کنید.");
    setSaving(true);
    void update({ ...form, brandName: form.brandName.trim(), instagram })
      .then(() => notify("تنظیمات با موفقیت در دیتابیس ذخیره شد."))
      .catch((error: unknown) =>
        notify(
          error instanceof Error ? error.message : "ذخیره تنظیمات ناموفق بود.",
        ),
      )
      .finally(() => setSaving(false));
  };

  if (loading)
    return <div className="empty-state">در حال دریافت تنظیمات سایت...</div>;
  if (error)
    return (
      <div className="empty-state">
        <b>دریافت تنظیمات ناموفق بود.</b>
        <p>{error}</p>
        <button type="button" className="btn btn-outline" onClick={onRetry}>
          تلاش مجدد
        </button>
      </div>
    );

  return (
    <div className="settings-layout">
      <aside className="settings-nav">
        <div className="settings-nav-title">تنظیمات عمومی</div>
        <a className="settings-nav-item active" href="#settings-identity">
          <Settings size={16} />
          اطلاعات پایه
        </a>
        <a className="settings-nav-item" href="#settings-contact">
          <Phone size={16} />
          اطلاعات تماس
        </a>
        <a className="settings-nav-item" href="#settings-social">
          <Instagram size={16} />
          شبکه‌های اجتماعی
        </a>
        <a className="settings-nav-item" href="#settings-branding">
          <ImagePlus size={16} />
          هویت بصری
        </a>
        <div className="settings-tip">
          <Sparkles size={16} />
          <b>نکته</b>
          <p>اطلاعات این فرم پس از ذخیره در دیتابیس سایت ثبت می‌شود.</p>
        </div>
      </aside>
      <div className="settings-content">
        <SectionCard id="settings-identity" className="settings-card">
          <CardTitle
            title="اطلاعات هویتی"
            subtitle="نام و معرفی کسب‌وکار در وب‌سایت"
          />
          <div className="settings-form">
            <div className="form-field">
              <label htmlFor="setting-brand">نام کسب‌وکار</label>
              <input
                id="setting-brand"
                maxLength={100}
                value={form.brandName}
                onChange={(event) => change("brandName", event.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="setting-tagline">شعار برند</label>
              <input
                id="setting-tagline"
                maxLength={180}
                value={form.tagline}
                onChange={(event) => change("tagline", event.target.value)}
                placeholder="شعار کوتاه برند"
              />
            </div>
            <div className="form-field full">
              <label htmlFor="setting-about">معرفی کوتاه</label>
              <textarea
                id="setting-about"
                rows={4}
                maxLength={2000}
                value={form.about}
                onChange={(event) => change("about", event.target.value)}
              />
              <small>
                متنی کوتاه برای معرفی مجموعه در صفحه اصلی و درباره ما
              </small>
            </div>
          </div>
        </SectionCard>
        <SectionCard id="settings-contact" className="settings-card">
          <CardTitle
            title="راه‌های ارتباطی"
            subtitle="اطلاعاتی که در بخش تماس با ما نمایش داده می‌شوند"
          />
          <div className="settings-form">
            <div className="form-field">
              <label htmlFor="setting-phone1">شماره تماس اول</label>
              <div className="input-icon">
                <Phone size={16} />
                <input
                  id="setting-phone1"
                  type="tel"
                  maxLength={25}
                  value={form.phone1}
                  onChange={(event) => change("phone1", event.target.value)}
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="setting-phone2">شماره تماس دوم</label>
              <div className="input-icon">
                <Phone size={16} />
                <input
                  id="setting-phone2"
                  type="tel"
                  maxLength={25}
                  value={form.phone2}
                  onChange={(event) => change("phone2", event.target.value)}
                />
              </div>
            </div>
            <div className="form-field full">
              <label htmlFor="setting-map">کد یا نشانی نقشه</label>
              <textarea
                id="setting-map"
                rows={3}
                value={form.mapEmbed}
                onChange={(event) => change("mapEmbed", event.target.value)}
                placeholder="کد iframe یا نشانی نقشه"
              />
            </div>
            <div className="form-field full">
              <label htmlFor="setting-address">آدرس</label>
              <div className="input-icon align-start">
                <MapPin size={16} />
                <textarea
                  id="setting-address"
                  rows={2}
                  maxLength={500}
                  value={form.address}
                  onChange={(event) => change("address", event.target.value)}
                />
              </div>
            </div>
          </div>
        </SectionCard>
        <SectionCard id="settings-social" className="settings-card">
          <CardTitle
            title="شبکه‌های اجتماعی"
            subtitle="لینک شبکه‌های اجتماعی رسمی مجموعه"
          />
          <div className="form-field">
            <label htmlFor="setting-instagram">آدرس صفحه اینستاگرام</label>
            <div className="input-icon">
              <Instagram size={16} />
              <input
                id="setting-instagram"
                dir="ltr"
                type="url"
                maxLength={300}
                value={form.instagram}
                onChange={(event) => change("instagram", event.target.value)}
                placeholder="https://www.instagram.com/username"
              />
            </div>
          </div>
        </SectionCard>
        <SectionCard id="settings-branding" className="settings-card">
          <CardTitle
            title="لوگوی وب‌سایت"
            subtitle="هویت بصری برند در بخش‌های مختلف سایت"
          />
          <div className="logo-setting">
            <div className="logo-preview">
              <img
                src={form.logo || "/assets/brand-logo.png"}
                alt="پیش‌نمایش لوگو"
              />
            </div>
            <div>
              <b>لوگوی فعلی</b>
              <p>تصویر پس از فشرده‌سازی در سرور سایت ذخیره می‌شود.</p>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogo}
                hidden
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={logoProcessing}
                onClick={() => logoInputRef.current?.click()}
              >
                <Upload size={15} />
                {logoProcessing ? "در حال پردازش..." : "بارگذاری لوگوی جدید"}
              </button>
            </div>
          </div>
        </SectionCard>
        <div className="settings-save">
          <span>
            <CheckCheck size={15} />
            آخرین تغییرات را ذخیره کنید.
          </span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={save}
            disabled={saving || logoProcessing}
          >
            <Save size={16} />
            {saving ? "در حال ذخیره..." : "ذخیره تنظیمات"}
          </button>
        </div>
      </div>
    </div>
  );
}
