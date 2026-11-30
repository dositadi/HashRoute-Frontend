import { expect, type Page, test } from "@playwright/test";

/*
 * The links flows against the real backend (HashRoute in Docker, `just cmp-up`), with
 * http://localhost:5173 in its ALLOW_ORIGINS. Each test registers a fresh account, so tests never
 * share links.
 */

async function signUp(page: Page) {
  const id = `${Date.now()}${Math.floor(Math.random() * 1e6)}`;
  await page.goto("/register");
  await page.getByLabel("Name").fill("E2E Ada");
  await page.getByLabel("Email").fill(`e2e-${id}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill("Hashroute$1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/app$/);
}

test("create, copy and deactivate a link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await signUp(page);

  // Empty state first: a sample on a ColorPanel, no stats.
  await expect(page.getByRole("heading", { name: "Nothing here yet" })).toBeVisible();

  // Create
  await page.getByLabel("Paste a long link").fill("example.com/e2e/landing-page");
  await page.getByRole("button", { name: "Shorten link" }).click();
  const ticket = page.getByRole("list", { name: "Newest links" }).getByRole("article").first();
  await expect(ticket).toBeVisible();
  await expect(page.getByLabel("Paste a long link")).toHaveValue("");

  // Copy: the clipboard holds the full short URL the ticket shows.
  await ticket.getByRole("button", { name: "Copy short link" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/^https?:\/\/.+\/[0-9A-Za-z]+$/);

  // Details → Deactivate → confirm: back on the list, gone, with a toast.
  await ticket.getByRole("link", { name: /^Details for/ }).click();
  await expect(page).toHaveURL(/\/app\/links\/[^/]+$/);
  await page.getByRole("button", { name: "Deactivate", exact: true }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("can't be undone");
  await dialog.getByRole("button", { name: "Deactivate link" }).click();
  await expect(page).toHaveURL(/\/app\/links$/);
  await expect(page.getByText(/^Link .+ deactivated$/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your list is empty" })).toBeVisible();
});

test("create a link with the keyboard only", async ({ page }) => {
  await signUp(page);
  // A URL carried over from the landing page is prefilled and focused: Enter is all it takes.
  await page.goto(`/app?url=${encodeURIComponent("https://example.com/keyboard-only")}`);
  await expect(page.getByLabel("Paste a long link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("list", { name: "Newest links" }).getByRole("article")).toHaveCount(1);
  await expect(page).toHaveURL(/\/app$/);

  // Copy from the keyboard: focus the new ticket's copy button and press Enter.
  const copy = page
    .getByRole("list", { name: "Newest links" })
    .getByRole("button", { name: "Copy short link" });
  await copy.focus();
  await page.keyboard.press("Enter");
  // Announced politely to screen readers.
  await expect(
    page
      .locator("[aria-live]")
      .filter({ hasText: /^Copied$/ })
      .first(),
  ).toBeAttached();
});
