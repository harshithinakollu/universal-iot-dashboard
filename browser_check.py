"""Run with Python and Playwright Chromium installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as runner:
    browser = runner.chromium.launch()
    for width in (375, 1440):
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.goto(Path(__file__).with_name("index.html").resolve().as_uri())
        assert page.locator("strong").count() == 3
        page.select_option("#devices", "studio")
        page.select_option("#metric", "humidity_pct")
        assert "60 samples" in page.inner_text("#value")
        assert page.locator("polyline").get_attribute("points")
        with page.expect_download() as download:
            page.click("#export")
        assert len(download.value.path().read_text().splitlines()) == 181
        page.click("summary")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=f"preview-{width}.png", full_page=True)
        page.close()
    browser.close()
