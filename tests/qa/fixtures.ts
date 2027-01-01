import { expect, test as base, type Page } from "@playwright/test";
import uz from "../../messages/uz.json";
import de from "../../messages/de.json";

export const locales = ["uz", "de"] as const;
export type Locale = typeof locales[number];
export const themes = ["light", "dark"] as const;
export type Theme = typeof themes[number];
export const messages = { uz, de };
const origin = "http://127.0.0.1:3100";

export const test = base.extend({
  context: async ({ context }, run) => {
    await context.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== origin) return route.abort();
      // Analytics/telemetry writes are acknowledged but never reach the server.
      if (url.pathname === "/api/analytics/page-view" || url.pathname === "/api/content-views") {
        return route.fulfill({ status: 200, json: { ok: true } });
      }
      if (!["GET", "HEAD"].includes(request.method())) return route.abort();
      if (url.pathname === "/api/navigation/freshness") {
        // Fixed fixture: exactly the guide section has new content.
        return route.fulfill({ status: 200, json: { sections: ["/guide"] } });
      }
      if (url.pathname === "/api/auth/session") return route.fulfill({ status: 200, json: {} });
      if (url.pathname === "/api/account/me") return route.fulfill({ status: 401, json: { error: "Unauthorized" } });
      if (url.pathname === "/api/messages/unread-count") return route.fulfill({ status: 200, json: { unreadCount: 0 } });
      // Prevent the local Next image optimizer from fetching remote assets on the test's behalf.
      if (url.pathname === "/_next/image" && !/^\/(?!\/)/.test(url.searchParams.get("url") ?? "")) return route.abort();
      // No other API calls are part of these public, read-only tests.
      if (url.pathname.startsWith("/api/")) return route.abort();
      // Block unrelated section prefetches: no testing of DB-backed routes in P01.
      if (/^\/(uz|de)(?:\/|$)/.test(url.pathname) &&
          !/^\/(uz|de)\/(guide|__uzde_qa_missing_page_404__)$/.test(url.pathname)) return route.abort();
      return route.continue();
    });
    await run(context);
  },
});
export { expect };

export async function setTheme(page: Page, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.addInitScript((value) => {
    localStorage.setItem("vatandoshlar-theme", value);
  }, theme);
}

export async function openGuide(page: Page, locale: Locale) {
  const response = await page.goto(`/${locale}/guide`, { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(`${origin}/${locale}/guide`);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(
    locale === "uz" ? "Germaniya böyiça qöllanmalar" : "Ratgeber rund um Deutschland",
  );
  // Wait for the guest header to finish hydration and for the deterministic New badge.
  const header = page.locator("[data-uzde-ipad-header]");
  await expect(header.locator(`a[href="/${locale}/id/login"]:visible`)).toBeVisible();
  if ((page.viewportSize()?.width ?? 0) >= 1024) {
    await expect(header.locator(`a[href="/${locale}/guide"]:visible`).getByText("New", { exact: true })).toBeVisible();
  }
  await page.evaluate(async () => { await document.fonts.ready; });
}

export async function checkNoHorizontalOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}

export async function openMobileMenu(page: Page, locale: Locale) {
  const trigger = page.getByRole("button", { name: messages[locale].Header.accessibility.openMenu, exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: messages[locale].Header.mobile.navigationTitle, exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(`a[href="/${locale}/guide"]`).getByText("New", { exact: true })).toBeVisible();
  return dialog;
}
