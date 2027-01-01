import { checkNoHorizontalOverflow, expect, locales, messages, openGuide, openMobileMenu, setTheme, test, themes, type Locale } from "./fixtures";
import type { Page } from "@playwright/test";

async function openNotFound(page: Page, locale: Locale) {
  const response = await page.goto(`/${locale}/__uzde_qa_missing_page_404__`, { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(404);
  const state = page.locator('[data-page-state="not-found"]');
  await expect(state.getByRole("heading", { level: 1 })).toContainText(messages[locale].NotFoundPage.title);
  await expect(state.getByRole("main").locator(`a[href="/${locale}"]`)).toBeVisible();
  await expect(state.getByRole("main").locator(`a[href="/${locale}/guide"]`)).toBeVisible();
  await checkNoHorizontalOverflow(page);
  await page.evaluate(async () => { await document.fonts.ready; });
  return state;
}

for (const locale of locales) {
  test(`${locale} · guide, navigation, scroll and 404 @smoke`, async ({ page }, testInfo) => {
    await setTheme(page, "light");
    await openGuide(page, locale);
    await checkNoHorizontalOverflow(page);
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", `https://uzde.de/${locale}/guide`);
    for (const language of locales) {
      await expect(page.locator(`head link[rel="alternate"][hreflang="${language}"]`)).toHaveAttribute("href", `https://uzde.de/${language}/guide`);
    }
    const width = page.viewportSize()!.width;
    const header = page.locator("[data-uzde-ipad-header]");
    const desktop = header.getByRole("navigation", { name: messages[locale].Header.accessibility.mainNavigation });
    if (width < 1024) {
      await expect(desktop).toBeHidden();
      const dialog = await openMobileMenu(page, locale);
      await expect(header.locator('[aria-controls="mobile-navigation"]')).toHaveAttribute("aria-expanded", "true");
      const links = dialog.locator(`a[href="/${locale}/market"], a[href="/${locale}/safar"], a[href="/${locale}/community"], a[href="/${locale}/places"]`);
      await expect(links).toHaveCount(4);
      const rects = await links.evaluateAll((items) => items.map((item) => {
        const { x, y, width, height } = item.getBoundingClientRect();
        return { x, y, width, height };
      }));
      const [a, b, c, d] = rects;
      expect(rects.every((rect) => rect.width > 0 && rect.height >= 44)).toBe(true);
      expect(Math.abs(a.y - b.y)).toBeLessThan(2);
      expect(Math.abs(c.y - d.y)).toBeLessThan(2);
      expect(Math.abs(a.x - c.x)).toBeLessThan(2);
      expect(Math.abs(b.x - d.x)).toBeLessThan(2);
      expect(b.x).toBeGreaterThan(a.x);
      expect(c.y).toBeGreaterThan(a.y);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(header.locator('[aria-controls="mobile-navigation"]')).toHaveAttribute("aria-expanded", "false");
    } else {
      await expect(desktop).toBeVisible();
      await expect(header.locator('[aria-controls="mobile-navigation"]')).toBeHidden();
    }
    if (testInfo.project.name.startsWith("ipad-")) {
      await expect(page.locator('[data-uzde-ipad-sticky="true"]')).toBeAttached();
    }
    // iPhone's existing absolute WebView fallback is intentional; other headers stay top-aligned.
    if (!testInfo.project.name.startsWith("iphone-")) {
      const scrollRange = await page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight);
      if (testInfo.project.name.startsWith("ipad-")) expect(scrollRange).toBeGreaterThan(0);
      if (scrollRange > 0) {
        await page.evaluate(() => window.scrollTo(0, 360));
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
      }
      await expect.poll(async () => Math.abs((await header.boundingBox())?.y ?? Infinity)).toBeLessThanOrEqual(2);
    }
    const state = await openNotFound(page, locale);
    await state.getByRole("main").locator(`a[href="/${locale}/guide"]`).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/guide$`));
  });

  for (const theme of themes) {
    test(`${locale} · ${theme} · guide and menu @visual`, async ({ page }) => {
      await setTheme(page, theme);
      await openGuide(page, locale);
      if (theme === "dark") await expect(page.locator("html")).toHaveClass(/\bdark\b/);
      else await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
      await checkNoHorizontalOverflow(page);
      // Do not approve a screenshot containing a broken hero image.
      const hero = page.getByRole("main").locator('img[src*="knowledge-editorial"]');
      await expect(hero).toBeVisible();
      await expect.poll(() => hero.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
      await expect(page).toHaveScreenshot(`guide-${locale}-${theme}.png`);
      if (page.viewportSize()!.width < 1024) {
        await openMobileMenu(page, locale);
        await expect(page).toHaveScreenshot(`mobile-menu-${locale}-${theme}.png`);
      }
    });
    test(`${locale} · ${theme} · 404 @visual`, async ({ page }) => {
      await setTheme(page, theme);
      await openNotFound(page, locale);
      if (theme === "dark") await expect(page.locator("html")).toHaveClass(/\bdark\b/);
      else await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
      await expect(page).toHaveScreenshot(`404-${locale}-${theme}.png`);
    });
  }
}
