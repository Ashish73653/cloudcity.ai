import { test, expect } from "@playwright/test";
test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
});
test("Touch city tour, sound and BYTE reactions", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await page.goto("/");
  await page.getByLabel("Menu", { exact: true }).tap();
  await page.getByLabel("Menu", { exact: true }).tap();
  await page.locator(".sky .sound").tap();
  await expect(page.locator(".sky .sound")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const byte = page.locator(".pilot button");
  for (let i = 0; i < 5; i++) await byte.tap();
  await expect(page.locator(".pilot")).toContainText("dance routine");
  await expect(page.locator(".pilot [role=status]")).toHaveCount(0);
  for (let i = 0; i < 6; i++) {
    await page.locator(".s" + i).tap();
    await expect(page.locator("dialog")).toContainText("District 0" + (i + 1));
    await page.getByLabel("Close", { exact: true }).tap();
  }
  await page.locator(".games button").nth(4).tap();
  await page.getByText("Start game").tap();
  await page.locator(".pipes button").first().tap();
  await expect(page.locator("dialog")).toContainText("1 turn");
  expect(errors).toEqual([]);
});
