import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import Module from "node:module";
import path from "node:path";
import fs from "node:fs";
import ts from "typescript";

const calls = [];
let responses = [];
let apiError = null;
const mockApiRequest = async (url, init = {}) => {
  calls.push({ url, init });
  if (apiError) throw apiError;
  if (!responses.length) throw new Error(`Unexpected API request: ${url}`);
  const next = responses.shift();
  if (next instanceof Error) throw next;
  return next;
};

const originalLoad = Module._load;
Module._load = function patchedLoad(request, parent, isMain) {
  if (
    request === "./api" &&
    parent?.filename?.includes(`${path.sep}src${path.sep}services${path.sep}`)
  ) {
    return { apiRequest: mockApiRequest };
  }
  return originalLoad.call(this, request, parent, isMain);
};

after(() => {
  Module._load = originalLoad;
});

function loadTypeScript(relativePath) {
  const filename = path.resolve(relativePath);
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const loadedModule = new Module(filename);
  loadedModule.filename = filename;
  loadedModule.paths = Module._nodeModulePaths(path.dirname(filename));
  loadedModule._compile(output, filename);
  return loadedModule.exports;
}

const messages = loadTypeScript("src/services/message.service.ts");
const catalog = loadTypeScript("src/services/catalog.service.ts");
const news = loadTypeScript("src/services/news.service.ts");
const site = loadTypeScript("src/services/site.service.ts");

function respond(...items) {
  responses = [...items];
  apiError = null;
  calls.length = 0;
}
function rejectWith(error) {
  responses = [];
  apiError = error;
  calls.length = 0;
}
function paginated(results, next = null, count = results.length) {
  return { count, next, previous: null, results };
}

const apiCategory = {
  id: 7,
  name: "دسته آزمایشی",
  slug: "test-category",
  description: "توضیحات",
  is_active: true,
  color: "sand",
  image_url: "/media/category.webp",
  products_count: 2,
};
const apiProduct = {
  id: 11,
  category: 7,
  name: "محصول آزمایشی",
  slug: "test-product",
  short_desc: "خلاصه",
  full_desc: "توضیحات کامل",
  image_url: "/media/product.webp",
  is_featured: true,
  is_active: false,
  created_at: "2026-12-01T10:00:00Z",
};
const apiMessage = {
  id: 4,
  name: "کاربر",
  phone: "09120000000",
  message: "پیام آزمایشی",
  date: "2026-12-01T10:00:00Z",
  is_read: false,
};
const apiNews = {
  id: 21,
  title: "خبر آزمایشی",
  slug: "test-news",
  summary: "خلاصه خبر",
  body: "متن خبر",
  cover_url: "/media/news.webp",
  published_at: "2026-12-01T10:00:00Z",
  is_published: true,
  gallery: [
    {
      id: 31,
      news: 21,
      image_url: "/media/gallery.webp",
      caption: "تصویر",
      sort_order: 1,
    },
  ],
  gallery_count: 1,
};
const apiFactory = {
  id: 9,
  title: "کارخانه",
  image_url: "/media/factory.webp",
  is_active: true,
  sort_order: 2,
};
const apiSettings = {
  id: 1,
  brand_name: "برند",
  tagline: "شعار",
  logo_url: "/media/logo.webp",
  about_short: "درباره",
  phone_1: "02100000000",
  phone_2: "",
  address: "تهران",
  instagram: "https://instagram.com/example",
  map_embed: "",
};
const categoryDraft = {
  name: " دسته جدید ",
  slug: "new-category",
  description: " توضیح ",
  active: true,
  color: "rose",
  image: "",
};
const productDraft = {
  name: " محصول جدید ",
  categoryId: 7,
  shortDesc: " خلاصه ",
  fullDesc: " متن ",
  featured: false,
  active: true,
  image: "",
  createdAt: "",
};
const newsDraft = {
  title: " خبر جدید ",
  summary: " خلاصه ",
  body: " متن خبر ",
  published: true,
  date: "",
  publishedAt: "2026-12-01",
  cover: "",
  gallery: 0,
};
const settingsDraft = {
  brandName: "برند جدید",
  tagline: "شعار",
  about: "درباره",
  phone1: "021",
  phone2: "",
  address: "تهران",
  instagram: "",
  mapEmbed: "",
  logo: "",
};

beforeEach(() => respond());

test("getMessages builds pagination, search and unread filter query parameters", async () => {
  respond(paginated([apiMessage], null, 13));
  const result = await messages.getMessages(2, 25, "  تست  ", "unread");
  const url = new URL(calls[0].url, "https://example.test");
  assert.equal(url.pathname, "/messages/");
  assert.equal(url.searchParams.get("page"), "2");
  assert.equal(url.searchParams.get("page_size"), "25");
  assert.equal(url.searchParams.get("search"), "تست");
  assert.equal(url.searchParams.get("is_read"), "false");
  assert.equal(result.count, 13);
  assert.equal(result.pageSize, 25);
  assert.equal(result.items[0].read, false);
  assert.equal(result.items[0].name, "کاربر");
});

test("getMessages omits blank search and all-status filter", async () => {
  respond(paginated([]));
  await messages.getMessages();
  const query = new URL(calls[0].url, "https://example.test").searchParams;
  assert.equal(query.has("search"), false);
  assert.equal(query.has("is_read"), false);
  assert.equal(query.get("page"), "1");
  assert.equal(query.get("page_size"), "100");
});

test("getMessages maps the read filter to is_read=true", async () => {
  respond(paginated([]));
  await messages.getMessages(1, 10, "", "read");
  assert.equal(
    new URL(calls[0].url, "https://example.test").searchParams.get("is_read"),
    "true",
  );
});

test("message summary uses the summary endpoint", async () => {
  const summary = { total: 8, unread: 3, read: 5 };
  respond(summary);
  assert.deepEqual(await messages.getMessageSummary(), summary);
  assert.equal(calls[0].url, "/messages/summary/");
});

test("markMessageAsRead sends PATCH JSON and maps the response", async () => {
  respond({ ...apiMessage, is_read: true });
  const result = await messages.markMessageAsRead(4);
  assert.equal(calls[0].url, "/messages/4/");
  assert.equal(calls[0].init.method, "PATCH");
  assert.deepEqual(JSON.parse(calls[0].init.body), { is_read: true });
  assert.equal(result.read, true);
});

test("deleteMessage sends DELETE to the selected message", async () => {
  respond(undefined);
  await messages.deleteMessage(4);
  assert.equal(calls[0].url, "/messages/4/");
  assert.equal(calls[0].init.method, "DELETE");
});

test("getCategories maps API names and image fields to frontend contract", async () => {
  respond(paginated([apiCategory]));
  const [result] = await catalog.getCategories();
  assert.deepEqual(result, {
    id: 7,
    name: "دسته آزمایشی",
    slug: "test-category",
    description: "توضیحات",
    active: true,
    color: "sand",
    image: "/media/category.webp",
  });
});

test("getProducts maps category, flags, descriptions and invalid-safe date labels", async () => {
  respond(paginated([{ ...apiProduct, created_at: "not-a-date" }]));
  const [result] = await catalog.getProducts();
  assert.equal(result.categoryId, 7);
  assert.equal(result.featured, true);
  assert.equal(result.active, false);
  assert.equal(result.createdAt, "not-a-date");
  assert.equal(result.image, "/media/product.webp");
});

test("catalog list follows every pagination page", async () => {
  respond(
    paginated(
      [apiCategory],
      "https://example.test/api/categories/?page=2&page_size=100",
      2,
    ),
    paginated([{ ...apiCategory, id: 8, name: "صفحه دوم" }], null, 2),
  );
  const result = await catalog.getCategories();
  assert.equal(result.length, 2);
  assert.equal(result[1].name, "صفحه دوم");
  assert.match(calls[0].url, /page_size=100&page=1/);
  assert.match(calls[1].url, /page_size=100&page=2/);
});

test("createCategory trims text and sends multipart form data", async () => {
  respond(apiCategory);
  await catalog.createCategory(categoryDraft);
  const { init } = calls[0];
  assert.equal(calls[0].url, "/categories/");
  assert.equal(init.method, "POST");
  assert.ok(init.body instanceof FormData);
  assert.equal(init.body.get("name"), "دسته جدید");
  assert.equal(init.body.get("description"), "توضیح");
  assert.equal(init.body.get("is_active"), "true");
  assert.equal(init.body.get("color"), "rose");
});

test("updateCategory sends PATCH and remove-image instruction", async () => {
  respond(apiCategory);
  await catalog.updateCategory({ ...categoryDraft, id: 7, removeImage: true });
  assert.equal(calls[0].url, "/categories/7/");
  assert.equal(calls[0].init.method, "PATCH");
  assert.equal(calls[0].init.body.get("remove_image"), "true");
});

test("deleteCategory and deleteProduct use resource-specific DELETE endpoints", async () => {
  respond(undefined, undefined);
  await catalog.deleteCategory(7);
  await catalog.deleteProduct(11);
  assert.deepEqual(
    calls.map((call) => [call.url, call.init.method]),
    [
      ["/categories/7/", "DELETE"],
      ["/products/11/", "DELETE"],
    ],
  );
});

test("createProduct serializes category and status fields", async () => {
  respond(apiProduct);
  await catalog.createProduct(productDraft);
  const form = calls[0].init.body;
  assert.equal(calls[0].url, "/products/");
  assert.equal(form.get("category"), "7");
  assert.equal(form.get("name"), "محصول جدید");
  assert.equal(form.get("is_featured"), "false");
  assert.equal(form.get("is_active"), "true");
});

test("catalog rejects malformed image data before making a request", async () => {
  await assert.rejects(
    () =>
      catalog.createProduct({
        ...productDraft,
        image: "data:image/gif;base64,AAAA",
      }),
    /فرمت تصویر/,
  );
  assert.equal(calls.length, 0);
});

test("getNews maps publication status, cover and gallery images", async () => {
  respond(paginated([apiNews]));
  const [item] = await news.getNews();
  assert.equal(item.id, 21);
  assert.equal(item.published, true);
  assert.equal(item.cover, "/media/news.webp");
  assert.equal(item.gallery, 1);
  assert.equal(item.galleryImages[0].sortOrder, 1);
  assert.equal(item.galleryImages[0].image, "/media/gallery.webp");
  const query = new URL(calls[0].url, "https://example.test").searchParams;
  assert.equal(query.get("ordering"), "-published_at");
  assert.equal(query.get("page_size"), "100");
});

test("getNews passes trimmed search query", async () => {
  respond(paginated([]));
  await news.getNews("  خبر  ");
  assert.equal(
    new URL(calls[0].url, "https://example.test").searchParams.get("search"),
    "خبر",
  );
});

test("createNews sends multipart fields and maps returned item", async () => {
  respond({ ...apiNews, gallery: [], gallery_count: 0 });
  const result = await news.createNews(newsDraft);
  const form = calls[0].init.body;
  assert.equal(calls[0].url, "/news/");
  assert.equal(calls[0].init.method, "POST");
  assert.ok(form instanceof FormData);
  assert.equal(form.get("title"), "خبر جدید");
  assert.equal(form.get("is_published"), "true");
  assert.equal(result.id, 21);
});

test("updateNews sends PATCH to the selected news item", async () => {
  respond({ ...apiNews, gallery: [], gallery_count: 0 });
  await news.updateNews({ ...newsDraft, id: 21, published: false });
  assert.equal(calls[0].url, "/news/21/");
  assert.equal(calls[0].init.method, "PATCH");
  assert.equal(calls[0].init.body.get("is_published"), "false");
});

test("createNews rejects unsupported cover data before API request", async () => {
  await assert.rejects(
    () =>
      news.createNews({
        ...newsDraft,
        cover: "data:image/svg+xml;base64,AAAA",
      }),
    /فرمت تصویر/,
  );
  assert.equal(calls.length, 0);
});

test("deleteNews uses DELETE for the selected item", async () => {
  respond(undefined);
  await news.deleteNews(21);
  assert.equal(calls[0].url, "/news/21/");
  assert.equal(calls[0].init.method, "DELETE");
});

test("createNews synchronizes newly added gallery images and reloads the saved item", async () => {
  const saved = { ...apiNews, gallery: [], gallery_count: 0 };
  respond(
    saved,
    {
      id: 32,
      news: 21,
      image_url: "/media/new-gallery.webp",
      caption: "",
      sort_order: 1,
    },
    {
      ...apiNews,
      gallery_count: 1,
      gallery: [
        {
          id: 32,
          news: 21,
          image_url: "/media/new-gallery.webp",
          caption: "",
          sort_order: 1,
        },
      ],
    },
  );
  const result = await news.createNews({
    ...newsDraft,
    newGalleryImages: ["data:image/png;base64,aGVsbG8="],
  });
  assert.equal(calls.length, 3);
  assert.equal(calls[1].url, "/news-images/");
  assert.equal(calls[1].init.method, "POST");
  assert.equal(calls[1].init.body.get("news"), "21");
  assert.equal(calls[2].url, "/news/21/");
  assert.equal(result.galleryImages[0].id, 32);
});

test("updateNews removes selected gallery images and reloads the item", async () => {
  respond({ ...apiNews, gallery_count: 1 }, undefined, {
    ...apiNews,
    gallery: [],
    gallery_count: 0,
  });
  const result = await news.updateNews({
    ...newsDraft,
    id: 21,
    removedGalleryImageIds: [31],
  });
  assert.equal(calls[1].url, "/news-images/31/");
  assert.equal(calls[1].init.method, "DELETE");
  assert.equal(calls[2].url, "/news/21/");
  assert.equal(result.gallery, 0);
});

test("getFactoryImages follows absolute pagination URLs and maps image fields", async () => {
  respond(
    {
      results: [apiFactory],
      next: "https://example.test/api/factory-images/?page=2",
    },
    { results: [{ ...apiFactory, id: 10 }], next: null },
  );
  const result = await site.getFactoryImages();
  assert.equal(result.length, 2);
  assert.equal(result[0].image, "/media/factory.webp");
  assert.equal(result[1].id, 10);
  assert.equal(calls[1].url, "/api/factory-images/?page=2");
});

test("createFactoryImage requires an image before calling API", async () => {
  await assert.rejects(
    () =>
      site.createFactoryImage({
        title: "بدون تصویر",
        image: "",
        active: true,
        order: 1,
      }),
    /تصویر انتخاب کنید/,
  );
  assert.equal(calls.length, 0);
});

test("createFactoryImage sends multipart data and maps response", async () => {
  respond(apiFactory);
  const result = await site.createFactoryImage({
    title: "کارخانه",
    image: "data:image/png;base64,aGVsbG8=",
    active: true,
    order: 2,
  });
  assert.equal(calls[0].url, "/factory-images/");
  assert.equal(calls[0].init.body.get("title"), "کارخانه");
  assert.equal(calls[0].init.body.get("sort_order"), "2");
  assert.equal(result.active, true);
});

test("updateFactoryImage and deleteFactoryImage use item-specific endpoints", async () => {
  respond(apiFactory, undefined);
  await site.updateFactoryImage({
    id: 9,
    title: "ویرایش",
    image: "/media/existing.webp",
    active: false,
    order: 3,
  });
  await site.deleteFactoryImage(9);
  assert.equal(calls[0].url, "/factory-images/9/");
  assert.equal(calls[0].init.method, "PATCH");
  assert.equal(calls[0].init.body.get("is_active"), "false");
  assert.equal(calls[1].url, "/factory-images/9/");
  assert.equal(calls[1].init.method, "DELETE");
});

test("getSiteSettings maps server field names to frontend settings", async () => {
  respond(apiSettings);
  const result = await site.getSiteSettings();
  assert.equal(calls[0].url, "/site-settings/");
  assert.equal(result.brandName, "برند");
  assert.equal(result.phone1, "02100000000");
  assert.equal(result.logo, "/media/logo.webp");
});

test("saveSiteSettings sends PATCH and preserves text fields", async () => {
  respond(apiSettings);
  await site.saveSiteSettings(settingsDraft);
  assert.equal(calls[0].url, "/site-settings/1/");
  assert.equal(calls[0].init.method, "PATCH");
  assert.equal(calls[0].init.body.get("brand_name"), "برند جدید");
  assert.equal(calls[0].init.body.get("map_embed"), "");
});

test("dashboard summary calls the aggregate endpoint", async () => {
  const summary = {
    products: 10,
    active_products: 8,
    categories: 3,
    active_categories: 3,
    news: 4,
    published_news: 2,
    messages: 9,
    unread_messages: 1,
    factory_images: 5,
    active_factory_images: 4,
  };
  respond(summary);
  assert.deepEqual(await site.getDashboardSummary(), summary);
  assert.equal(calls[0].url, "/dashboard-summary/");
});

test("service errors propagate to the caller without being swallowed", async () => {
  const failure = new Error("سرور در دسترس نیست");
  rejectWith(failure);
  await assert.rejects(
    () => messages.getMessageSummary(),
    (error) => error === failure,
  );
});
