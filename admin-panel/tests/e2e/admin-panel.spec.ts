import { test, expect, type Page } from '@playwright/test';

const username = process.env.E2E_ADMIN_USERNAME;
const password = process.env.E2E_ADMIN_PASSWORD;

async function loginAsAdmin(page: Page) {
  test.skip(!username || !password, 'Set E2E_ADMIN_USERNAME and E2E_ADMIN_PASSWORD to run authenticated E2E tests.');

  await page.goto('/admin/login/?next=/');
  await page.locator('#id_username').fill(username!);
  await page.locator('#id_password').fill(password!);
  await page.locator('input[type="submit"]').click();
  await expect(page).not.toHaveURL(/\/admin\/login/);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'داشبورد' })).toBeVisible();
}

test('private API rejects an unauthenticated request', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/messages/`);
  expect([401, 403]).toContain(response.status());
});

test('Django admin session grants access to the React admin panel', async ({ page }) => {
  await loginAsAdmin(page);
  await expect(page.getByRole('navigation', { name: 'ناوبری اصلی' })).toBeVisible();
  await expect(page.getByText('مدیر سایت').first()).toBeVisible();
});

test('admin can navigate through every main section', async ({ page }) => {
  await loginAsAdmin(page);

  const sections = [
    ['محصولات', 'محصولات'],
    ['دسته‌بندی‌ها', 'دسته‌بندی‌ها'],
    ['اخبار و مقالات', 'اخبار و مقالات'],
    ['تصاویر کارخانه', 'تصاویر کارخانه'],
    ['پیام‌های دریافتی', 'پیام‌های دریافتی'],
    ['تنظیمات سایت', 'تنظیمات سایت'],
    ['داشبورد', 'داشبورد'],
  ] as const;

  for (const [navigationLabel, heading] of sections) {
    await page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('button', { name: new RegExp(navigationLabel) }).click();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
});

test('content creation dialogs open and close without submitting', async ({ page }) => {
  await loginAsAdmin(page);

  const cases = [
    { section: 'دسته‌بندی‌ها', action: 'دسته‌بندی جدید', dialog: 'افزودن دسته‌بندی' },
    { section: 'محصولات', action: 'افزودن محصول', dialog: 'افزودن محصول' },
    { section: 'اخبار و مقالات', action: 'افزودن خبر', dialog: 'افزودن خبر و مقاله' },
    { section: 'تصاویر کارخانه', action: 'افزودن تصویر', dialog: 'افزودن تصویر کارخانه' },
  ];

  for (const item of cases) {
    await page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('button', { name: new RegExp(item.section) }).click();
    await page.getByRole('button', { name: item.action }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: item.dialog })).toBeVisible();
    await dialog.getByRole('button', { name: 'انصراف' }).click();
    await expect(dialog).toBeHidden();
  }
});

test('admin can create and delete a category through the UI and API', async ({ page }) => {
  await loginAsAdmin(page);
  await page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('button', { name: /دسته‌بندی‌ها/ }).click();

  const categoryName = `تست خودکار ${Date.now()}`;
  const createResponse = page.waitForResponse((response) =>
    response.url().includes('/api/categories/') && response.request().method() === 'POST',
  );

  await page.getByRole('button', { name: 'دسته‌بندی جدید' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('#category-name').fill(categoryName);
  await dialog.getByRole('button', { name: 'ذخیره دسته‌بندی' }).click();

  const created = await createResponse;
  expect(created.ok()).toBeTruthy();
  await expect(page.getByRole('heading', { name: categoryName })).toBeVisible();

  page.once('dialog', (confirmation) => confirmation.accept());
  const deleteResponse = page.waitForResponse((response) =>
    response.url().includes('/api/categories/') && response.request().method() === 'DELETE',
  );
  await page.getByRole('button', { name: `حذف ${categoryName}` }).click();
  const deleted = await deleteResponse;
  expect([200, 204]).toContain(deleted.status());
  await expect(page.getByRole('heading', { name: categoryName })).toHaveCount(0);
});

test('product status filter can switch between all, active and inactive', async ({ page }) => {
  await loginAsAdmin(page);
  await page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('button', { name: /محصولات/ }).click();

  const statusFilter = page.getByRole('combobox', { name: 'فیلتر وضعیت' });
  await expect(statusFilter).toBeVisible();
  await statusFilter.selectOption('active');
  await expect(statusFilter).toHaveValue('active');
  await statusFilter.selectOption('inactive');
  await expect(statusFilter).toHaveValue('inactive');
  await statusFilter.selectOption('all');
  await expect(statusFilter).toHaveValue('all');
});

test('message read-state filters remain interactive', async ({ page }) => {
  await loginAsAdmin(page);
  await page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('button', { name: /پیام‌های دریافتی/ }).click();

  await page.locator('.message-toolbar').getByRole('button', { name: /خوانده‌نشده/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'پیام‌های دریافتی' })).toBeVisible();
  await page.locator('.message-toolbar').getByRole('button', { name: 'خوانده‌شده' }).click();
  await page.locator('.message-toolbar').getByRole('button', { name: /همه پیام‌ها/ }).click();
});

test('site settings form is displayed and exposes its save action', async ({ page }) => {
  await loginAsAdmin(page);
  await page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('button', { name: /تنظیمات سایت/ }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'تنظیمات سایت' })).toBeVisible();
  await expect(page.locator('#setting-brand')).toBeVisible();
  await expect(page.getByRole('button', { name: 'ذخیره تنظیمات' })).toBeVisible();
});
