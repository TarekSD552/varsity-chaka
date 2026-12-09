import asyncio
import os
import tempfile
from pathlib import Path
from playwright.async_api import async_playwright

async def run():
    admin_username = os.environ.get("VARSITY_ADMIN_USERNAME")
    admin_password = os.environ.get("VARSITY_ADMIN_PASSWORD")
    uni_admin_username = os.environ.get("VARSITY_UNI_ADMIN_USERNAME")
    uni_admin_password = os.environ.get("VARSITY_UNI_ADMIN_PASSWORD")
    if not all((admin_username, admin_password, uni_admin_username, uni_admin_password)):
        raise RuntimeError("Set the VARSITY_ADMIN_* and VARSITY_UNI_ADMIN_* environment variables before running.")

    output_dir = Path(tempfile.gettempdir())
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, channel="chrome")
        context = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await context.new_page()

        print("[1] Super Admin Login...")
        await page.goto("http://127.0.0.1:5173/#/login?admin=1", wait_until="networkidle")
        await page.fill("#login-ident", admin_username)
        await page.fill("#login-password", admin_password)
        await page.click("#login-submit-btn")
        await page.wait_for_url("**/admin/dashboard**", timeout=15000)
        await page.wait_for_timeout(3000)

        # Check telemetry badge
        status_text = await page.inner_text("#hero-status-text")
        print(f"[2] Super Admin Telemetry Status: {status_text}")
        assert "Live" in status_text or "Connected" in status_text, f"Unexpected status: {status_text}"

        unis_count = await page.inner_text("#hero-unis-count")
        print(f"[3] Active Tenants KPI: {unis_count}")
        assert unis_count != "--", "KPI is still --"

        await page.screenshot(
            path=str(output_dir / "varsity_chaka_admin_dashboard_connected_live.png"),
            full_page=True
        )

        print("[4] Logging out and logging in as DIU University Admin...")
        await page.goto("http://127.0.0.1:5173/#/login?admin=1", wait_until="networkidle")
        await page.evaluate("() => localStorage.clear()")
        await page.reload(wait_until="networkidle")
        await page.fill("#login-ident", uni_admin_username)
        await page.fill("#login-password", uni_admin_password)
        await page.click("#login-submit-btn")
        await page.wait_for_url("**/uni-admin/dashboard**", timeout=15000)
        await page.wait_for_timeout(3000)

        uni_status = await page.inner_text("#uni-hero-status-text")
        print(f"[5] University Admin Telemetry Status: {uni_status}")
        assert "Live" in uni_status or "Connected" in uni_status, f"Unexpected status: {uni_status}"

        students_kpi = await page.inner_text("#kpi-students-count")
        riders_kpi = await page.inner_text("#kpi-riders-count")
        print(f"[6] Uni KPIs -> Students: {students_kpi}, Riders: {riders_kpi}")
        assert students_kpi != "--" and riders_kpi != "--", "Uni KPIs are still --"

        await page.screenshot(
            path=str(output_dir / "varsity_chaka_uni_admin_connected_live.png"),
            full_page=True
        )

        await browser.close()
        print("[7] All browser tests & live telemetry checks completed successfully!")

if __name__ == "__main__":
    asyncio.run(run())
