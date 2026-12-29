import type { AdminData } from "../types";

export const seed: AdminData = {
  categories: [
    { id: 1, name: 'آجیل و مغزها', slug: 'nuts', description: 'انواع آجیل و مغزهای تازه و باکیفیت', active: true, color: 'sand' },
    { id: 2, name: 'خشکبار', slug: 'dried-fruits', description: 'میوه‌های خشک و محصولات طبیعی', active: true, color: 'peach' },
    { id: 3, name: 'تخمه و دانه‌ها', slug: 'seeds', description: 'تخمه و دانه‌های خوراکی', active: true, color: 'olive' },
    { id: 4, name: 'ادویه و چاشنی', slug: 'spices', description: 'ادویه‌های منتخب', active: true, color: 'rose' },
  ],
  products: [
    { id: 1, name: 'پسته اکبری', categoryId: 1, shortDesc: 'پسته ممتاز و دستچین‌شده', fullDesc: 'پسته اکبری با کیفیت ممتاز، تازه و دستچین‌شده.', featured: true, active: true, image: '', createdAt: '۱۴۰۵/۰۸/۲۸' },
    { id: 2, name: 'بادام درختی', categoryId: 1, shortDesc: 'بادام درختی درجه یک', fullDesc: 'بادام درختی تازه و خوش‌طعم.', featured: true, active: true, image: '', createdAt: '۱۴۰۵/۰۸/۲۵' },
    { id: 3, name: 'مغز گردو', categoryId: 1, shortDesc: 'مغز گردوی ایرانی', fullDesc: 'مغز گردوی مرغوب و تازه.', featured: false, active: true, image: '', createdAt: '۱۴۰۵/۰۸/۲۰' },
    { id: 4, name: 'قیسی زردآلو', categoryId: 2, shortDesc: 'میوه خشک طبیعی', fullDesc: 'قیسی زردآلو با طعم طبیعی و کیفیت بالا.', featured: false, active: true, image: '', createdAt: '۱۴۰۵/۰۸/۱۸' },
    { id: 5, name: 'تخمه کدو', categoryId: 3, shortDesc: 'تخمه کدو گوشتی', fullDesc: 'تخمه کدو تازه و باکیفیت.', featured: false, active: false, image: '', createdAt: '۱۴۰۵/۰۸/۱۲' },
  ],
  news: [
    { id: 1, title: 'راهنمای نگهداری صحیح از آجیل و خشکبار', summary: 'با رعایت چند نکته ساده، تازگی و کیفیت محصولات را حفظ کنید.', body: 'آجیل و خشکبار را در محیط خشک، خنک و دور از نور مستقیم نگهداری کنید.', published: true, date: '۱۴۰۵/۰۸/۲۹', cover: '', gallery: 3 },
    { id: 2, title: 'چرا کیفیت و تازگی خشکبار اهمیت دارد؟', summary: 'آشنایی با معیارهای انتخاب خشکبار مرغوب و تازه.', body: 'کیفیت مواد اولیه و شرایط نگهداری در طعم و ارزش غذایی اثرگذار است.', published: true, date: '۱۴۰۵/۰۸/۲۲', cover: '', gallery: 2 },
    { id: 3, title: 'معرفی محصولات منتخب فصل', summary: 'نگاهی به محصولات منتخب و تازه این فصل.', body: 'محصولات منتخب فصل با دقت انتخاب شده‌اند.', published: false, date: '۱۴۰۵/۰۸/۱۵', cover: '', gallery: 0 },
  ],
  factory: [
    { id: 1, title: 'فضای تولید و فرآوری', image: '/assets/IMG_20260819_213055_220.jpg', active: true, order: 1 },
    { id: 2, title: 'بخش آماده‌سازی محصولات', image: '/assets/IMG_20260819_213101_361.jpg', active: true, order: 2 },
    { id: 3, title: 'کنترل کیفیت محصولات', image: '/assets/IMG_20260819_213110_122.jpg', active: true, order: 3 },
    { id: 4, title: 'محیط کارخانه', image: '/assets/IMG_20260819_213114_713.jpg', active: false, order: 4 },
  ],
  messages: [
    { id: 1, name: 'علی رضایی', phone: '۰۹۱۲۱۲۳۴۵۶۷', message: 'سلام، برای خرید عمده پسته اکبری شرایط همکاری به چه صورت است؟', date: '۱۴۰۵/۰۹/۰۴ - ۱۰:۲۵', read: false },
    { id: 2, name: 'مریم احمدی', phone: '۰۹۳۵۱۲۳۴۵۶۷', message: 'آیا امکان ارسال محصولات به شهرستان وجود دارد؟', date: '۱۴۰۵/۰۹/۰۳ - ۱۶:۴۰', read: false },
    { id: 3, name: 'محمد کریمی', phone: '۰۹۱۴۱۲۳۴۵۶۷', message: 'لطفاً لیست قیمت محصولات را ارسال کنید.', date: '۱۴۰۵/۰۹/۰۲ - ۰۹:۱۵', read: true },
  ],
  settings: {
    brandName: 'خشکبار آقامحمدزاده', tagline: 'کیفیت، اصالت و تازگی در کنار هم', about: 'ما با انتخاب محصولات باکیفیت و توجه به تازگی و سلامت، تلاش می‌کنیم تجربه‌ای مطمئن از خرید خشکبار ارائه دهیم.', phone1: '۰۴۱-۳۳۳۳۳۳۳۳', phone2: '۰۹۱۴۱۲۳۴۵۶۷', address: 'آذربایجان شرقی، تبریز', instagram: 'https://instagram.com/', mapEmbed: '', logo: '/assets/brand-logo.png'
  }
};
