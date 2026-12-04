"""Permanent visual and functional regression suite for Runlytics AI."""

import os
import sys
from playwright.sync_api import sync_playwright

TARGET_URL = os.environ.get("RUNLYTICS_URL", "https://runlytics-ai.vercel.app")
VIEWPORTS = [(360, 800), (390, 844), (768, 1024), (1024, 768), (1440, 900)]


def run() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        errors: list[str] = []
        page.on("pageerror", lambda err: errors.append(str(err)))

        page.goto(TARGET_URL, wait_until="networkidle", timeout=60000)
        page.wait_for_selector(".readiness-panel", timeout=15000)

        # 1. Computed style checks (no unstyled panels, links, or zero-size chart bars)
        styles = page.evaluate(
            """() => {
              const rp = document.querySelector('.readiness-panel');
              const cta = document.querySelector('.cta');
              const card = document.querySelector('.card');
              const bars = Array.from(document.querySelectorAll('.bars span'));
              const chartBars = Array.from(document.querySelectorAll('.chart-bar-fill'));
              const rpCs = getComputedStyle(rp);
              const ctaCs = getComputedStyle(cta);
              const cardCs = getComputedStyle(card);
              return {
                rpBg: rpCs.backgroundImage !== 'none' || rpCs.backgroundColor !== 'rgba(0, 0, 0, 0)',
                rpPad: parseFloat(rpCs.paddingTop) >= 16,
                rpBorder: parseFloat(rpCs.borderTopWidth) >= 1,
                ctaUnderline: ctaCs.textDecorationLine.includes('underline'),
                ctaPad: parseFloat(ctaCs.paddingLeft) >= 12,
                ctaRadius: parseFloat(ctaCs.borderRadius) >= 8,
                cardBg: cardCs.backgroundImage !== 'none' || cardCs.backgroundColor !== 'rgba(0, 0, 0, 0)',
                barsCount: bars.length,
                barsVisible: bars.every(b => b.getBoundingClientRect().width > 2 && b.getBoundingClientRect().height > 5 && getComputedStyle(b).backgroundImage !== 'none'),
                chartBarsCount: chartBars.length,
                chartBarsVisible: chartBars.every(b => b.getBoundingClientRect().width > 2 && b.getBoundingClientRect().height > 5),
              };
            }"""
        )
        assert styles["rpBg"] and styles["rpPad"] and styles["rpBorder"], f"Readiness panel unstyled: {styles}"
        assert not styles["ctaUnderline"] and styles["ctaPad"] and styles["ctaRadius"], f"CTA unstyled: {styles}"
        assert styles["cardBg"], f"Card unstyled: {styles}"
        assert styles["barsCount"] >= 4 and styles["barsVisible"], f"Readiness bars broken: {styles}"
        assert styles["chartBarsCount"] >= 4 and styles["chartBarsVisible"], f"Chart bars broken: {styles}"

        # 2. Interactive checks: range switching, athlete switching, scenario loading, comparison
        initial_meta = page.locator(".active-meta").inner_text()
        page.locator(".seg-btn", has_text="90D").click()
        page.wait_for_timeout(200)
        meta_90 = page.locator(".active-meta").inner_text()
        assert meta_90 != initial_meta, "90D window did not recalculate volume/sessions"

        page.select_option("select[aria-label='Select synthetic athlete']", "ath-maya")
        page.wait_for_timeout(200)
        assert "MAYA IYER" in page.locator(".compare-table th.col-primary").inner_text().upper(), "Athlete switch failed in comparison"

        page.locator(".scenario-card", has_text="RL-01").click()
        page.wait_for_timeout(200)
        assert "Dev Kapoor" in page.locator(".active-meta").inner_text(), "Scenario RL-01 did not switch athlete"

        # 3. Responsive layout checks (no horizontal overflow)
        for w, h in VIEWPORTS:
            page.set_viewport_size({"width": w, "height": h})
            page.wait_for_timeout(150)
            overflow = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            assert overflow <= 1, f"Horizontal overflow {overflow}px at {w}x{h}"

        assert not errors, f"Page errors detected: {errors}"
        print(f"RUNLYTICS_VISUAL_OK | url={TARGET_URL} | styles={styles} | viewports={len(VIEWPORTS)}")
        browser.close()


if __name__ == "__main__":
    try:
        run()
    except Exception as exc:
        print(f"RUNLYTICS_VISUAL_FAIL: {exc}", file=sys.stderr)
        sys.exit(1)
