import { test, expect } from "@playwright/test";
import { mission, simulate, systems } from "../content/design";
function solution(date: number) {
  const w = mission(date);
  for (let a = 1; a <= 8; a++)
    for (let b = 1; b <= 6; b++) {
      const result = simulate(
        w.id,
        w.traffic,
        a,
        b,
        !!systems[w.id].cache,
        true,
      );
      if (!result.missed && result.cost <= w.budget) return { a, b, w };
    }
  throw Error("Unreachable target");
}
test("52 solvable weekly challenges, Monday reset", () => {
  for (let i = 0; i < 52; i++) solution(Date.UTC(2026, 0, 1) + i * 604800000);
  const monday = Date.UTC(2026, 11, 21);
  expect(mission(monday).start).toBe(mission(monday - 1).start + 1);
});
test("challenge and sandbox on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const { a, b, w } = solution(Date.now());
  await page.goto("/playground#weekly");
  await page.getByText("Check solution").click();
  await expect(page.getByRole("status")).toContainText("saturated");
  const sliders = page.getByRole("slider");
  await sliders.first().fill(String(a));
  await sliders.last().fill(String(b));
  if (systems[w.id].cache) await page.getByRole("checkbox").check();
  await page.getByText("Check solution").click();
  await expect(page.getByRole("status")).toContainText("Challenge complete");
  await page.reload();
  await expect(page.getByRole("status")).toContainText("Completed this week");
  await page.getByText("Sandbox").click();
  await page.getByText("Short links", { exact: true }).click();
  await page.getByLabel(/Edge cache/).check();
  await expect(page.locator(".architecture")).toContainText(
    "All requests served",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
});
test("bookmark a note and a video, persist and remove", async ({ page }) => {
  await page.route("https://www.instagram.com/**", (r) => r.abort());
  await page.goto("/notes/cache");
  await page.locator(".savePost").click();
  await page.goto("/");
  await page.locator("#notes .filters").getByText("Saved").click();
  await expect(page.locator(".shelf a")).toHaveCount(1);
  await page.locator(".reels button").first().click();
  await page.locator(".savePost").click();
  await page.reload();
  await page.locator("#watch .filters").getByText("Saved").click();
  await expect(page.locator(".reels button")).toHaveCount(1);
  await page.locator(".reels button").click();
  await page.locator(".savePost").click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".reels button")).toHaveCount(0);
});
test("creator uses Auth, uploads PDF and publishes through Data API (mock)", async ({
  page,
}) => {
  let row: Record<string, unknown> | undefined;
  let uploaded = false;
  await page.route("https://**/*", async (route) => {
    const req = route.request(),
      path = new URL(req.url()).pathname;
    let json: unknown = [];
    if (path.includes("/auth/v1/token"))
      json = {
        access_token: "test",
        refresh_token: "test",
        expires_in: 3600,
        token_type: "bearer",
        user: { id: "demo" },
      };
    if (path.endsWith("cloudcity_creators")) json = [{ user_id: "demo" }];
    if (path.includes("/storage/v1/object/")) {
      uploaded = true;
      json = { Key: "file.pdf" };
    }
    if (path.endsWith("cloudcity_library")) {
      if (req.method() === "GET") json = row ? [row] : [];
      else {
        row = { ...req.postDataJSON(), id: 7 };
        json = row;
      }
    }
    await route.fulfill({
      json,
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await page.goto("/creator");
  test.skip(
    (await page.getByText("Configure Supabase in the environment.").count()) >
      0,
    "No project settings",
  );
  await page.getByLabel("Email").fill("editor@example.test");
  await page.getByLabel("Password").fill("fixture");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByLabel("Title").fill("Traffic notes");
  await page.getByLabel("Slug").fill("traffic");
  await page.getByLabel("Topic").fill("Cloud");
  await page.getByLabel("Summary").fill("Traffic spikes");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "test.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-fixture"),
    });
  await page.getByText("Save draft", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Draft saved");
  expect(uploaded).toBeTruthy();
  expect(row?.visible).toBe(false);
  await page.getByText("Publish", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  expect(row?.visible).toBe(true);
  await page.getByText("New reel").click();
  await expect(page.getByLabel("Instagram post URL")).toBeVisible();
});
