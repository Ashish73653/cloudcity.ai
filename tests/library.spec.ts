import { test, expect } from "@playwright/test";
import { catalog } from "../content/catalog";
test("Remote catalog accepts public notes and reel links, with a local fallback", async () => {
  const original = global.fetch;
  const env = process.env;
  try {
    process.env = {
      ...env,
      SUPABASE_URL: "https://example.invalid",
      SUPABASE_PUBLISHABLE_KEY: "test",
    };
    const reel = {
      title: "Test",
      description: "Fixture",
      category: "Cloud Computing",
      tags: [],
      published: "2025-10-10",
      featured: true,
      instagramUrl: "https://www.instagram.com/reel/TEST/",
      thumbnail: "/cloud.webp",
      note: "guide",
    };
    global.fetch = async () =>
      Response.json([
        {
          kind: "note",
          content: {
            slug: "guide",
            title: "PDF",
            summary: "Test",
            topic: "Cloud",
            sections: [],
            pdf: "/guide.pdf",
          },
        },
        { kind: "reel", content: reel },
        { kind: "reel", content: { ...reel, instagramUrl: "javascript:test" } },
      ]);
    const data = await catalog();
    expect(data.reels).toContainEqual(reel);
    expect(
      data.reels.some((r) => r.instagramUrl.startsWith("javascript:")),
    ).toBe(false);
    expect(data.notes.at(-1)?.slug).toBe("guide");
    global.fetch = async () => new Response(null, { status: 503 });
    expect(
      (await catalog()).notes.some((n) => n.slug === "short-links"),
    ).toBeTruthy();
  } finally {
    global.fetch = original;
    process.env = env;
  }
});
test("Read and print notes on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/#notes");
  await page
    .locator("#notes")
    .getByText("System design", { exact: true })
    .first()
    .click();
  await expect(page.locator(".shelf a")).toHaveCount(2);
  await page.getByLabel("Search notes").fill("collision".slice(0, 5));
  await page.locator(".shelf a").first().click();
  await expect(page).toHaveURL(/notes\/short-links/);
  await expect(page.getByText("Handle the viral post")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".printNote")).toBeHidden();
  await expect(page.locator("article")).toBeVisible();
});
test("Watch links into reading", async ({ page }) => {
  await page.goto("/");

  await page.route("https://www.instagram.com/**", (route) => route.abort());
  await page
    .locator(".reels button")
    .filter({ hasText: "data center" })
    .click();
  await page.locator("dialog .noteLink").click();
  await expect(page.locator("h1")).toContainText("server goes offline");
});
