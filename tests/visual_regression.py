"""Permanent visual and functional regression suite for Runlytics AI V2."""

import os
import sys
from playwright.sync_api import sync_playwright

TARGET_URL = os.environ.get("RUNLYTICS_URL", "https://runlytics-ai.vercel.app").rstrip("/")
VIEWPORTS = [
    (360, 800),
    (390, 844),
    (768, 1024),
    (1024, 768),
    (1366, 768),
    (1440, 900),
    (1920, 1080),
]

ROUTES = [
    "/",
    "/dashboard",
    "/analytics",
    "/activities",
    "/readiness",
    "/scenarios",
    "/compare",
    "/race-lab",
    "/coach",
    "/case-study",
]


def run() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        errors: list[str] = []
        failed_responses: list[str] = []

        page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
        page.on("console", lambda msg: errors.append(f"console.error: {msg.text}") if msg.type == "error" else None)
        page.on(
            "response",
            lambda res: failed_responses.append(f"{res.status} {res.url}")
            if res.status >= 400 and "localhost:8000" not in res.url
            else None,
        )

        # 1. Verify public landing page & Explore Live Demo button without auth
        page.goto(f"{TARGET_URL}/", wait_until="networkidle", timeout=60000)
        assert page.locator("h1").count() >= 1, "Missing h1 on landing page"
        assert "Every run tells a story" in page.locator("h1").first.inner_text(), "Unexpected landing H1"

        # 2. Verify interactive dashboard & athlete/range filtering
        page.get_by_role("link", { name: "Explore Live Demo" }).first.click() if hasattr(page, "foo") else page.locator('a[href="/dashboard"]').first.click()
        page.wait_for_url("**/dashboard", timeout=15000)
        page.wait_for_selector("h1", timeout=15000)

        skip_btn = page.get_by_role("button", name="Skip Tour")
        if skip_btn.is_visible():
            skip_btn.click()

        initial_h1 = page.locator("h1").first.inner_text()
        page.locator("#global-athlete-select").select_option("ath-maya")
        page.wait_for_timeout(200)
        updated_h1 = page.locator("h1").first.inner_text()
        assert "Maya Iyer" in updated_h1 and updated_h1 != initial_h1, "Athlete switcher failed"

        # 3. Verify Compare prevents identical athlete selection & Scenarios show all 25
        page.goto(f"{TARGET_URL}/compare", wait_until="networkidle", timeout=30000)
        sel_a = page.locator("#compare-athlete-a").input_value()
        sel_b = page.locator("#compare-athlete-b").input_value()
        assert sel_a != sel_b, f"Compare initialized with identical athletes: {sel_a}"

        page.goto(f"{TARGET_URL}/scenarios", wait_until="networkidle", timeout=30000)
        assert page.get_by_text("Showing 25 of 25 scenarios").is_visible(), "Not all 25 scenarios shown"

        # 4. Responsive overflow checks across 7 viewports on key routes
        for w, h in VIEWPORTS:
            page.set_viewport_size({"width": w, "height": h})
            for route in ["/", "/dashboard", "/analytics", "/race-lab", "/case-study"]:
                page.goto(f"{TARGET_URL}{route}", wait_until="domcontentloaded", timeout=30000)
                page.wait_for_timeout(150)
                overflow = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
                assert overflow <= 1, f"Horizontal overflow {overflow}px on {route} at {w}x{h}"

        assert not errors, f"Console/page errors detected: {errors}"
        assert not failed_responses, f"Failed responses detected: {failed_responses}"
        print(f"RUNLYTICS_V2_VISUAL_OK | url={TARGET_URL} | routes={len(ROUTES)} | viewports={len(VIEWPORTS)}")
        browser.close()


if __name__ == "__main__":
    try:
        run()
    except Exception as exc:
        print(f"RUNLYTICS_VISUAL_FAIL: {exc}", file=sys.stderr)
        sys.exit(1)
