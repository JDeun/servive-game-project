#!/usr/bin/env python3
"""R10 research browser checks; Python Playwright + Chromium required.
Run with the exact checked-out index.html. Not a full acceptance or user test.
"""
import argparse
import json
from hashlib import sha256
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def run(html, executable):
    checks, errors, layouts = [], [], []

    def check(name, condition):
        checks.append({"id": name, "pass": bool(condition)})
        if not condition:
            raise AssertionError(name)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=executable, headless=True)
        try:
            for width, height in [(1440, 900), (1024, 768), (390, 844), (320, 640)]:
                for group in ["balanced", "compact", "specialized"]:
                    for large in [False, True]:
                        page = browser.new_page(viewport={"width": width, "height": height})
                        page.on("pageerror", lambda error: errors.append(str(error)))
                        page.route("http://**/*", lambda route: route.abort())
                        page.route("https://**/*", lambda route: route.abort())
                        tag = f"{width}x{height}-{group}-{'large' if large else 'default'}"

                        def button(action, **attrs):
                            selector = f'#app button[data-act="{action}"]'
                            for k, v in attrs.items():
                                selector += f'[data-{k}="{v}"]'
                            return page.locator(selector).first

                        def click(action, **attrs):
                            button(action, **attrs).click()

                        def reset(n):
                            page.goto(html.as_uri())
                            page.locator("#fixture").select_option(str(n))
                            page.locator("#grouping").select_option(group)
                            page.locator("#reset").click()
                            expect(page.locator("#screen-heading")).to_be_visible()
                            if large:
                                click("nav", screen="X")
                                click("setting", **{"param-key": "large"})
                                click("back")
                                check(tag+f"-font-{n}", page.locator("html").evaluate("e=>e.classList.contains('large')"))

                        reset(3)
                        check(tag+"-research-closed", not page.locator("#harness").evaluate("e=>e.open"))
                        click("nav", screen="I")
                        before = page.locator("#status").inner_text()
                        click("select", id="tin")
                        grid = page.locator(".grid")
                        check(tag+"-grid-tab-stop", grid.locator('button[tabindex="0"]').count() == 1 and grid.locator("button.cell").count() == 24)
                        grid.locator('button[tabindex="0"]').focus()
                        page.keyboard.press("End")
                        for _ in range(3):
                            page.keyboard.press("ArrowDown")
                        check(tag+"-keyboard-position", page.evaluate("document.activeElement.dataset.key") == "cell-5-3")
                        check(tag+"-focus-no-draft", page.locator(".draft").count() == 0 and page.locator("#status").inner_text() == before)
                        page.keyboard.press("Enter")
                        expect(page.locator(".draft")).to_contain_text("빈 용기")
                        check(tag+"-keyboard-draft-no-state", page.locator("#status").inner_text() == before)
                        click("cancel")
                        check(tag+"-cancel", page.locator(".draft").count() == 0 and page.locator("#status").inner_text() == before)
                        grid.locator('button[tabindex="0"]').focus()
                        page.keyboard.press("Space")
                        click("confirm")
                        check(tag+"-actual-transfer", "실제 이전" in page.locator("#result-heading").inner_text())
                        check(tag+"-receipt-focus", page.evaluate("document.activeElement.id") == "result-heading")
                        check(tag+"-page-width", page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"))
                        layouts.append({"tag": tag, "screen": "I", "metrics": page.evaluate("()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,cellFont:getComputedStyle(document.querySelector('.cell')).fontSize,gridViewport:document.querySelector('.grid-wrap').clientWidth,gridWidth:document.querySelector('.grid').scrollWidth})")})
                        reset(4)
                        click("nav", screen="M")
                        click("travelDraft")
                        click("inspectReport", id="r1")
                        click("reportBack")
                        check(tag+"-report-context", page.locator(".draft").count() == 1 and page.locator("#screen-heading").inner_text() == "지도·이동")
                        click("cancel")
                        reset(6)
                        click("nav", screen="C")
                        if group == "specialized":
                            click("specialView", value="detail")
                        click("offerDraft")
                        click("confirm")
                        click("handoverDraft")
                        click("leaveContact")
                        check(tag+"-expired-block", button("confirm").is_disabled())
                        click("cancel")
                        page.close()
        finally:
            browser.close()
    check("no-page-errors", not errors)
    return {"checks": checks, "layouts": layouts, "pageErrors": errors}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--html", type=Path, default=Path(__file__).with_name("index.html"))
    parser.add_argument("--chromium", default=None)
    parser.add_argument("--out", type=Path, default=Path("r10-browser-audit-results.json"))
    args = parser.parse_args()
    html = args.html.resolve()
    result = run(html, args.chromium)
    result["htmlSha256"] = sha256(html.read_bytes()).hexdigest()
    result["scope"] = "Actual local Chromium; selected research paths only, no human usability or full acceptance."
    args.out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Passed {len(result['checks'])} selected browser checks; {args.out}")
