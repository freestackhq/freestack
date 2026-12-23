import { expect, test } from "@playwright/test";
import { PHONE, expectNoSideScroll } from "./helpers";

/* The fixture build has exactly one event: the example-hackathon template. */

test.describe("Events", () => {
  test.use({ viewport: PHONE });

  test("homepage hides the partner events section when only the template event exists", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".org-events")).toHaveCount(0);
  });

  test("event detail page renders the example hackathon", async ({ page }) => {
    const res = await page.goto("/events/example-hackathon");
    expect(res?.status()).toBe(200);

    await expect(page.getByRole("heading", { level: 1, name: "Example Hackathon 2025" })).toBeVisible();
    await expect(page.locator(".event-meta")).toContainText("2025-06-15");
    await expect(page.locator(".event-meta")).toContainText("2025-06-22");
    await expect(page.locator(".event-meta")).toContainText("Online");

    const tools = page.locator(".featured-tools .tool-list");
    await expect(tools.getByRole("link", { name: "Neon" })).toHaveAttribute("href", "/databases/neon");
    await expect(tools.getByRole("link", { name: "Cloudflare Workers & Pages" })).toBeVisible();

    await expectNoSideScroll(page);
  });

  test("org events page lists the example hackathon card", async ({ page }) => {
    const res = await page.goto("/org/Example%20Org/events");
    expect(res?.status()).toBe(200);

    await expect(page.getByRole("heading", { level: 1, name: "Example Org events" })).toBeVisible();
    const card = page.locator(".event-card");
    await expect(card).toHaveCount(1);
    await expect(card.getByRole("heading", { name: "Example Hackathon 2025" })).toBeVisible();
    await expect(card).toContainText("Jun 15 - Jun 22, 2025");
    await expect(card).toContainText("Online");
    await expect(card).toContainText("Neon");

    await expectNoSideScroll(page);
  });
});
