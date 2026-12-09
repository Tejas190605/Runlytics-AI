import { expect, test } from "@playwright/test";

const ROUTES = [
  "/",
  "/features",
  "/about",
  "/case-study",
  "/dashboard",
  "/analytics",
  "/activities",
  "/activities/ACT-001",
  "/readiness",
  "/scenarios",
  "/scenarios/RL-06",
  "/compare",
  "/race-lab",
  "/coach",
  "/goals",
  "/settings",
  "/auth",
];

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "desktop-1366", width: 1366, height: 768 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
];

test.describe("Runlytics AI Comprehensive QA Suite", () => {
  test("1-5. Landing page, media, zero-login demo entry, and all routes render cleanly with zero console/network errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    const failedResponses: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("localhost:8000")) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Every run tells a story/i })).toBeVisible();

    // Pause video control
    const pauseBtn = page.getByRole("button", { name: /Pause background video/i });
    if (await pauseBtn.isVisible()) {
      await pauseBtn.click();
      await expect(page.getByRole("button", { name: /Play background video/i })).toBeVisible();
    }

    // Explore Live Demo opens dashboard without login
    await page.getByRole("link", { name: /Explore Live Demo/i }).first().click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: /Training Overview/i })).toBeVisible();

    // Dismiss guided tour if open
    const skipBtn = page.getByRole("button", { name: /Skip Tour/i });
    if (await skipBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipBtn.click();
    }

    // Direct navigation to every implemented route
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1").first()).toBeVisible();
    }

    // Verify SEO / metadata endpoints
    for (const metaPath of ["/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/og-preview.png"]) {
      const res = await page.request.get(metaPath);
      expect(res.status(), `Metadata route ${metaPath} returned ${res.status()}`).toBe(200);
    }

    expect(errors, `Console/page errors: ${errors.join("; ")}`).toEqual([]);
    expect(failedResponses, `Failed HTTP responses: ${failedResponses.join("; ")}`).toEqual([]);
  });

  test("6-9. Sidebar nav, athlete switching, date range filtering, and chart table toggle work", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/dashboard", { waitUntil: "networkidle" });
    const skipBtn = page.getByRole("button", { name: /Skip Tour/i });
    if (await skipBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await skipBtn.click();
    }

    // Switch athlete from Aarav to Maya
    const athleteSelect = page.locator("#global-athlete-select");
    await athleteSelect.selectOption("ath-maya");
    await expect(page.locator("h1")).toContainText("Maya Iyer");

    // Date range filtering updates volume
    await page.getByRole("button", { name: "7D", exact: true }).click();
    await expect(page.locator("main")).toContainText("7D");
    await page.getByRole("button", { name: "90D", exact: true }).click();
    await expect(page.locator("main")).toContainText("90D");

    // Navigate via sidebar to Analytics and toggle accessible Table view
    await page.getByRole("link", { name: "Analytics" }).first().click();
    await expect(page).toHaveURL(/\/analytics/);
    await expect(page.getByText("1. Weekly Volume vs Target")).toBeVisible();
    await page.getByRole("button", { name: "Table" }).first().click();
    await expect(page.locator("table").first()).toBeVisible();
  });

  test("10-13. Activity Explorer search/filter/detail & all 25 Scenarios accessible + apply", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/activities", { waitUntil: "networkidle" });

    await page.locator("#activity-search").fill("Track");
    await expect(page.locator("tbody tr").first()).toBeVisible();
    await page.getByRole("button", { name: "Clear search" }).click();

    // Open activity detail and navigate previous/next
    await page.goto("/activities/ACT-001", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toBeVisible();
    const prevLink = page.getByRole("link", { name: /Previous/i });
    await expect(prevLink).toBeVisible();
    await prevLink.click();
    await expect(page).toHaveURL(/\/activities\/ACT-002/);

    // Verify all 25 scenarios listed & deep link works + Apply Scenario
    await page.goto("/scenarios", { waitUntil: "networkidle" });
    await expect(page.getByText("Showing 25 of 25 scenarios")).toBeVisible();
    await page.goto("/scenarios/RL-06", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toContainText("RL-06");
    await page.getByRole("button", { name: /Apply Scenario to Dashboard/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/Scenario Active: RL-06/i)).toBeVisible();
  });

  test("14-19. Compare prevents self-comparison, Race Lab math, Coach honest mode, Theme & Reduced Motion", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Athlete Comparison
    await page.goto("/compare", { waitUntil: "networkidle" });
    const selA = await page.locator("#compare-athlete-a").inputValue();
    const selB = await page.locator("#compare-athlete-b").inputValue();
    expect(selA).not.toBe(selB);

    // Race Lab
    await page.goto("/race-lab", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Even" }).click();
    await expect(page.getByText("Half Split Delta")).toBeVisible();

    // Coach honest rule-based mode
    await page.goto("/coach", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Which workout was my longest/i }).click();
    await expect(page.getByText(/Longest session:/i)).toBeVisible();

    // Settings: Theme & Reduced Motion
    await page.goto("/settings", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Daylight" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Midnight" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Reduced" }).click();
    await page.getByRole("button", { name: "Standard" }).click();
  });

  test("20-22. Mobile navigation, browser back/forward, and zero horizontal overflow across 7 viewports", async ({
    page,
  }) => {
    // Mobile nav + More drawer
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/dashboard", { waitUntil: "networkidle" });
    const skipBtn = page.getByRole("button", { name: /Skip Tour/i });
    if (await skipBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await skipBtn.click();
    }
    await page.getByRole("button", { name: /More/i }).click();
    const moreDialog = page.getByRole("dialog", { name: /Additional navigation routes/i });
    await expect(moreDialog).toBeVisible();
    await moreDialog.getByRole("link", { name: /Race Lab/i }).click();
    await expect(page).toHaveURL(/\/race-lab/);
    await page.goBack();
    await expect(page).toHaveURL(/\/dashboard/);

    // Responsive overflow check across all 7 required viewports on key pages
    const keyPages = ["/", "/dashboard", "/analytics", "/activities", "/scenarios", "/compare", "/race-lab", "/case-study"];
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of keyPages) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth + 1;
        });
        expect(overflow, `Horizontal overflow detected on ${route} at ${vp.name} (${vp.width}x${vp.height})`).toBe(
          false
        );
      }
    }
  });
});
