import { expect, test } from "@playwright/test";

test("the app boots and has a page title", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("HashRoute");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
