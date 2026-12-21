import { test, expect } from "@playwright/test";

for (const width of [320, 390, 768, 1024, 1440, 1920])
  test("Layout " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    const title = page.locator("h1");
    await expect(title).toBeVisible();
    if (width < 940) await page.getByLabel("Menu", { exact: true }).click();
    await page.getByRole("navigation").getByText("Arcade").click();
    await expect(page).toHaveURL(/#arcade$/);
  });
test("World, lab, secrets and surprise", async ({ page }) => {
  await page.goto("/");
  const dialog = page.locator("dialog");
  const close = () =>
    page.getByRole("button", { name: "Close", exact: true }).click();
  await page.locator(".s0").click();
  await dialog.getByText("Traffic tsunami").click();
  await dialog.getByRole("slider").fill("1000");
  await expect(dialog).toContainText("100k waiting");
  await dialog.locator(".servers button").first().click();
  await expect(dialog).toContainText("400k waiting");
  await close();
  await page.getByLabel("Tune satellite").click();
  await expect(page.locator("#home")).toHaveClass(/disco/);
  await page.getByLabel("Inspect delivery drone").click();
  await expect(dialog).toContainText("Midnight Ping");
  await close();
  await page.locator(".surprise").click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.type("byte");
  await expect(dialog).toContainText("Midnight Ping");
});
test("Watch filters, playback, related videos and reset", async ({ page }) => {
  await page.goto("/");
  await page.route("https://www.instagram.com/**", (route) => route.abort());
  const ids = [
    "DhNEeZuMQUM",
    "DhNATGNsrdP",
    "DhM9qdPseVp",
    "DhM4rESscJO",
    "DhM1zFXTHxV",
  ];
  const cards = page.locator(".reels button");
  await expect(cards).toHaveCount(5);
  for (const [i, id] of ids.entries()) {
    await expect(cards.nth(i).locator("img")).toHaveAttribute(
      "src",
      "/reels/" + id + ".webp",
    );
    await cards.nth(i).click();
    const url = "https://www.instagram.com/p/" + id + "/";
    await expect(page.locator("dialog iframe")).toHaveAttribute(
      "src",
      url + "embed/",
    );
    await expect(page.locator("dialog a.btn")).toHaveAttribute("href", url);
    await page.keyboard.press("Escape");
  }
  await page.getByRole("button", { name: "Digital Dark", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await page.getByLabel("Search videos").fill("no match");
  await page.getByText("Show all videos").click();
  await cards.first().click();
  await page.locator(".option").first().click();
  await expect(page.locator("dialog iframe")).toHaveAttribute(
    "src",
    /DhNATGNsrdP/,
  );
});
test("Play all games and restart on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto("/");
  for (let i = 0; i < 5; i++) {
    await page.locator(".games button").nth(i).click();
    await page.getByText("Start game").click();
    const dialog = page.locator("dialog");
    const targets = [
      ".servers button:first-child",
      ".bugs button:enabled",
      ".actions button:first-child",
      ".directions button:nth-child(2)",
      ".pipes button:first-child",
    ];
    await dialog.locator(targets[i]).first().click();
    await expect(dialog).toContainText(
      ["Score 20", "Score 10", "Next excerpt", "25s", "1 turn"][i],
    );
    await dialog.getByLabel("Restart").click();
    await expect(dialog).toContainText("Score 0");
    await page.keyboard.press("Escape");
  }
});
test("404 arcade, high score and share", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "share", { value: undefined }),
  );
  await page.clock.install();
  await page.goto("/broken-link");
  await page.getByText("Start game").click();
  await page.locator(".bugs button:enabled").first().click();
  await page.clock.fastForward(10);
  await page.clock.runFor(21000);
  await expect(page.getByText("Play again")).toBeVisible();
  await page.getByText("Share").click();
  await expect(page.getByText("Result copied!")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Best 10")).toBeVisible();
});
test("Neural and cache controls", async ({ page }) => {
  await page.goto("/");
  await page.locator("#experiments button").nth(1).click();
  await page.getByRole("slider").fill("8");
  await expect(page.locator("dialog")).toContainText("24 weights");
  await page.getByText("Switch input").click();
  await page.keyboard.press("Escape");
  await page.locator("#experiments button").last().click();
  await page.getByText("Prime cache").click();
  await expect(page.locator("dialog")).toContainText("20 ms");
});
