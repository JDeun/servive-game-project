"""Reproducible R11 VD03 authored-document audit; no product or human test.

Uses the local HTML string in Chromium, observes rendered controls and the
research model's snapshot, and checks explicit WF04/05 expected outcomes.
Root text scaling is tested separately from browser zoom. No network is needed.
"""
import argparse
import hashlib
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", type=Path, default=Path(__file__).with_name("information-map.html"))
    parser.add_argument("--source", type=Path, default=Path(__file__).parent.parent / "r10-wireframe" / "index.html")
    parser.add_argument("--chromium", default="/usr/bin/chromium")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--previews", type=Path)
    return parser.parse_args()


def model_text(text):
    start = text.index("function wireframeModel(){")
    end = text.index("\n}", start) + 2
    return text[start:end]


args = parse_args()
if args.out.exists():
    raise SystemExit("Refusing to overwrite audit result")
raw = args.html.read_bytes()
html = raw.decode("utf-8")
source = args.source.read_text(encoding="utf-8")
checks, layouts, errors, requests, captures = [], [], [], [], []
browser_version = None
fatal = None
startup_error = None
browser_started = False
ui_document_loaded = False


def check(name, passed, **observed):
    checks.append({"id": name, "passed": bool(passed), **observed})


def snapshot(page):
    return page.evaluate("() => vd03.snapshot()")


def action(page, event, value=None, record_id=None):
    selector = '[data-action="' + event + '"]'
    if value is not None:
        selector += '[data-value="' + value + '"]'
    if record_id is not None:
        selector += '[data-id="' + record_id + '"]'
    page.locator(selector).filter(visible=True).first.click()


def reset(page, fixture):
    page.locator("#fixture-select").select_option(str(fixture))
    page.locator("#reset").click()


def report_text(page, record_id):
    return page.locator('article[data-report-id="' + record_id + '"]').inner_text()


def capture(page, name):
    if args.previews:
        args.previews.mkdir(parents=True, exist_ok=True)
        path = args.previews / (name + ".png")
        page.screenshot(path=str(path), full_page=True)
        captures.append({"name": name, "path": str(path)})


def layout_checks(page, style, view):
    for width, height in [(1440, 900), (820, 900), (390, 844), (320, 640)]:
        for scale in [1, 1.25, 2]:
            page.set_viewport_size({"width": width, "height": height})
            page.evaluate("v => document.documentElement.style.fontSize = (v * 100) + '%'", scale)
            record = page.evaluate("""() => {
                const d = document.documentElement;
                const visible = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
                const controls = [...document.querySelectorAll('button,select,summary')].filter(visible);
                const labels = [...document.querySelectorAll('h1,h2,h3,p,dt,dd,button,summary')].filter(e => visible(e) && e.clientWidth > 0);
                const clipped = labels.filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1);
                const map = document.querySelector('#map-view');
                const known = document.querySelector('#known-places');
                return {
                    documentWidth: d.scrollWidth, viewportWidth: d.clientWidth,
                    minControlWidth: Math.min(...controls.map(e => e.getBoundingClientRect().width)),
                    minControlHeight: Math.min(...controls.map(e => e.getBoundingClientRect().height)),
                    clippedTextCount: clipped.length,
                    clippedText: clipped.slice(0,12).map(e => ({tag:e.tagName,id:e.id,text:e.innerText.slice(0,80),scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight})),
                    rootFontSize: parseFloat(getComputedStyle(d).fontSize),
                    mapWidth: map && visible(map) ? map.clientWidth : null,
                    knownPlacesVisible: !!(known && visible(known)),
                    unknownVisible: !!(known && visible(known) && known.innerText.includes('미확인')),
                    controlCount: controls.length
                };
            }""")
            record.update({"style": style, "view": view, "width": width, "height": height, "rootTextScale": scale})
            layouts.append(record)
            check(f"{style}-{view}-layout-{width}-{scale}",
                  record["documentWidth"] <= record["viewportWidth"] + 1
                  and record["minControlWidth"] >= 43.9
                  and record["minControlHeight"] >= 43.9
                  and record["clippedTextCount"] == 0,
                  documentWidth=record["documentWidth"], viewportWidth=record["viewportWidth"],
                  minControlWidth=record["minControlWidth"], minControlHeight=record["minControlHeight"],
                  clippedText=record["clippedText"])
            if style == "a" and view == "reports" and width == 320 and scale == 2:
                capture(page, "a-reports-320-text200")
    page.set_viewport_size({"width": 1440, "height": 900})
    page.evaluate("() => {document.documentElement.style.fontSize = '100%'; scrollTo(0,0);}")


source_integrity = {
    "kind": "source_integrity_only",
    "exactModelReuse": model_text(html) == model_text(source),
    "sourceModelSha256": hashlib.sha256(model_text(source).encode()).hexdigest(),
    "authoredModelSha256": hashlib.sha256(model_text(html).encode()).hexdigest(),
    "countedAsUiCheck": False
}

try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium, headless=True, args=["--no-sandbox"])
        browser_started = True
        browser_version = browser.version
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.set_default_timeout(3000)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: requests.append({"url": request.url, "method": request.method}))
        # Each external request is recorded and blocked: this authored demo needs none.
        page.route("**/*", lambda route: route.abort())
        try:
            page.set_content(html, wait_until="load")
            page.wait_for_function("() => !!window.vd03")
            ui_document_loaded = True
            for style in "abc":
                page.locator('#styles [data-style="' + style + '"]').click()
                reset(page, 4)
                initial = snapshot(page)
                base = initial["world"]
                original_reports = base["reports"]
                check(style + "-map-initial", initial["fixture"] == 4 and initial["screen"] == "M"
                      and base["minutes"] == 520 and base["battery"] == 3
                      and len(base["reports"]) == 2 and len(base["observations"]) == 1
                      and base["place"] == "임시 거처" and base["journey"] == "idle")

                # Map inspection and selection are UI work, not movement or discovery.
                action(page, "mapScope", "목적지 확대")
                action(page, "target", "임시 거처")
                action(page, "route", "남쪽 연결")
                viewed = snapshot(page)
                check(style + "-map-view-no-world-change", viewed["world"] == base
                      and viewed["mapScope"] == "목적지 확대" and viewed["target"] == "임시 거처")
                action(page, "target", "공동시설")
                action(page, "route", "북쪽 연결")
                action(page, "mapScope", "전체")

                # Native keyboard round-trip must restore the invoking map control.
                page.locator("#map-report-r1").focus()
                origin_key = page.locator("#map-report-r1").get_attribute("data-key")
                page.keyboard.press("Enter")
                opened = snapshot(page)
                check(style + "-keyboard-open-report", opened["screen"] == "N" and opened["report"] == "r1"
                      and opened["world"] == base)
                page.locator("#report-back").focus()
                page.keyboard.press("Enter")
                focused = page.evaluate("() => ({id:document.activeElement.id,key:document.activeElement.dataset.key})")
                check(style + "-keyboard-return-focus", snapshot(page)["screen"] == "M"
                      and snapshot(page)["world"] == base and (focused["id"] == "map-report-r1" or focused.get("key") == origin_key),
                      observedFocus=focused)
                page.locator("#nav-map").focus()
                page.keyboard.press("Tab")
                next_focus = page.evaluate("() => document.activeElement.id")
                page.keyboard.press("Enter")
                check(style + "-keyboard-tab-navigation", next_focus == "nav-reports" and snapshot(page)["screen"] == "N"
                      and snapshot(page)["world"] == base, nextFocus=next_focus)

                action(page, "reportMode", "주제별")
                action(page, "compareReport", record_id="r2")
                action(page, "reviewReport", "보류", "r1")
                compared = snapshot(page)
                r1_text, r2_text = report_text(page, "r1"), report_text(page, "r2")
                check(style + "-report-compare-source-and-time", compared["world"] == base
                      and compared["compareReport"] == "r2" and compared["reportReview"].get("r1") == "보류"
                      and all(t in r1_text for t in ["07:20", "07:45", "수신한 방송", "미확인"])
                      and all(t in r2_text for t in ["시각 미상", "08:05", "직접 대화", "미확인"]))
                alternate = {"a": "b", "b": "c", "c": "a"}[style]
                page.locator('#styles [data-style="' + alternate + '"]').click()
                check(style + "-style-preserves-report-state", snapshot(page) == compared
                      and page.locator('#styles button[aria-pressed="true"]').count() == 1)
                page.locator('#styles [data-style="' + style + '"]').click()
                page.locator("#nav-map").click()

                # A new selected route must not silently rewrite an existing draft.
                action(page, "travelDraft")
                draft = snapshot(page)["draft"]
                action(page, "route", "남쪽 연결")
                selected = snapshot(page)
                check(style + "-route-selection-keeps-draft", selected["world"] == base
                      and selected["route"] == "남쪽 연결" and selected["draft"] == draft
                      and draft["route"] == "북쪽 연결")
                page.locator("#map-report-r1").click()
                draft_away = snapshot(page)
                check(style + "-draft-wrong-workspace-disabled", draft_away["screen"] == "N"
                      and draft_away["draft"] == draft and draft_away["world"] == base
                      and page.locator("#confirm").is_disabled())
                page.locator('#styles [data-style="' + alternate + '"]').click()
                check(style + "-style-keeps-travel-draft", snapshot(page) == draft_away)
                page.locator('#styles [data-style="' + style + '"]').click()
                page.locator("#report-back").click()
                page.locator("#confirm").click()
                accepted = snapshot(page)
                aw = accepted["world"]
                check(style + "-departure-accepted-not-arrived", aw["minutes"] == 520 and aw["journey"] == "moving"
                      and aw["place"] == "임시 거처" and aw["destination"] == "공동시설"
                      and aw["route"] == "북쪽 연결" and accepted["route"] == "남쪽 연결"
                      and not aw["contact"] and aw["lastContact"]["at"] == "08:40"
                      and len(aw["observations"]) == 1 and len(aw["receipts"]) == 1
                      and aw["battery"] == 3 and aw["reports"] == original_reports)
                action(page, "travelStep")
                blocked = snapshot(page)["world"]
                known_blocked = page.locator("#known-places").inner_text()
                check(style + "-north-block-observed-only-after-step", blocked["minutes"] == 530
                      and blocked["journey"] == "interrupted" and blocked["place"] == "이동 구간"
                      and blocked["northBlocked"] and blocked["observations"][-1]["key"] == "북쪽 연결"
                      and blocked["observations"][-1]["at"] == "08:50"
                      and not any(o["key"] == "공동시설" for o in blocked["observations"])
                      and len(blocked["receipts"]) == 2 and "08:50" in known_blocked and "미확인" in known_blocked)
                if style == "a":
                    capture(page, "a-map-observed-block")
                action(page, "route", "북쪽 연결")
                check(style + "-known-block-disables-departure", page.locator('[data-action="travelDraft"]').is_disabled())
                action(page, "route", "남쪽 연결")
                action(page, "travelDraft")
                page.locator("#confirm").click()
                action(page, "travelStep")
                arrived = snapshot(page)["world"]
                known_arrived = page.locator("#known-places").inner_text()
                check(style + "-south-arrival-preserves-history", arrived["minutes"] == 540
                      and arrived["journey"] == "arrived" and arrived["place"] == "공동시설"
                      and arrived["travelElapsed"] == 10 and len(arrived["receipts"]) == 4
                      and arrived["observations"][0] == base["observations"][0]
                      and arrived["observations"][-1]["at"] == "09:00"
                      and arrived["items"] == base["items"] and arrived["shelf"] == base["shelf"]
                      and arrived["reports"] == original_reports
                      and "08:40" in known_arrived and "09:00" in known_arrived and "미확인" in known_arrived)
                layout_checks(page, style, "map")

                reset(page, 5)
                radio_base = snapshot(page)["world"]
                check(style + "-radio-initial", snapshot(page)["fixture"] == 5 and snapshot(page)["screen"] == "N"
                      and radio_base["minutes"] == 520 and radio_base["battery"] == 3 and len(radio_base["reports"]) == 2)
                action(page, "policy", "미사용")
                policy_draft = snapshot(page)["draft"]
                check(style + "-policy-draft-no-consumption", snapshot(page)["world"] == radio_base
                      and policy_draft["kind"] == "policy" and policy_draft["value"] == "미사용")
                page.locator("#nav-map").click()
                check(style + "-policy-wrong-workspace-disabled", page.locator("#confirm").is_disabled()
                      and snapshot(page)["draft"] == policy_draft and snapshot(page)["world"] == radio_base)
                page.locator("#nav-reports").click()
                page.locator("#cancel").click()
                check(style + "-cancel-no-receipt", snapshot(page)["draft"] is None and snapshot(page)["world"] == radio_base)
                action(page, "policy", "미사용")
                page.locator("#confirm").click()
                off = snapshot(page)["world"]
                check(style + "-policy-commit-no-listening", off["policy"] == "미사용"
                      and off["minutes"] == 520 and off["battery"] == 3 and off["reports"] == radio_base["reports"]
                      and len(off["receipts"]) == 1 and page.locator('[data-action="listenDraft"]').is_disabled())
                action(page, "policy", "수동 확인")
                check(style + "-unconfirmed-manual-still-off", snapshot(page)["world"] == off
                      and page.locator('[data-action="listenDraft"]').is_disabled())
                page.locator("#confirm").click()
                manual = snapshot(page)["world"]
                check(style + "-manual-policy-no-new-reports", manual["policy"] == "수동 확인"
                      and manual["minutes"] == 520 and manual["battery"] == 3 and manual["reports"] == radio_base["reports"]
                      and len(manual["receipts"]) == 2)
                action(page, "listenDraft")
                check(style + "-listen-draft-no-receipt", snapshot(page)["world"] == manual
                      and snapshot(page)["draft"]["kind"] == "listen")
                page.locator("#cancel").click()
                check(style + "-listen-cancel-no-consumption", snapshot(page)["world"] == manual)
                action(page, "listenDraft")
                page.locator("#confirm").click()
                first = snapshot(page)["world"]
                r12 = first["reports"][-1]
                check(style + "-first-incomplete-receipt", first["minutes"] == 525 and first["battery"] == 2
                      and len(first["reports"]) == 3 and r12["id"] == "r12" and r12["topic"] == "대상 미확인"
                      and r12["origin"] == "미상" and r12["received"] == "08:45"
                      and "앞뒤 내용은 수신하지 못했습니다" in r12["body"]
                      and first["reports"][:2] == radio_base["reports"] and len(first["receipts"]) == 3)
                action(page, "listenDraft")
                page.locator("#confirm").click()
                second = snapshot(page)["world"]
                r13 = second["reports"][-1]
                check(style + "-second-correction-retains-original", second["minutes"] == 530 and second["battery"] == 1
                      and len(second["reports"]) == 4 and r13["id"] == "r13" and r13["corrects"] == "r1"
                      and r13["received"] == "08:50" and "정확한 새 이용 시간은 수신하지 못했습니다" in r13["body"]
                      and second["reports"][:2] == radio_base["reports"] and len(second["receipts"]) == 4)
                action(page, "compareReport", record_id="r1")
                action(page, "reviewReport", "재검토", "r13")
                corrected_view = snapshot(page)
                old_text, correction_text = report_text(page, "r1"), report_text(page, "r13")
                check(style + "-correction-display-is-claim", corrected_view["world"] == second
                      and corrected_view["reportReview"].get("r13") == "재검토"
                      and all(t in old_text for t in ["07:20", "07:45", "미확인"])
                      and all(t in correction_text for t in ["08:50", "미상", "미확인", "정확한 새 이용 시간"]))
                page.locator('#styles [data-style="' + alternate + '"]').click()
                check(style + "-style-keeps-correction", snapshot(page) == corrected_view)
                page.locator('#styles [data-style="' + style + '"]').click()
                capture(page, style + "-reports-correction")
                page.locator("#nav-map").click()
                correction_map = page.locator("#known-places").inner_text()
                check(style + "-received-correction-not-map-observation", snapshot(page)["world"] == second
                      and len(second["observations"]) == 1 and "미확인" in correction_map)
                page.locator("#nav-reports").click()
                layout_checks(page, style, "reports")
                action(page, "listenDraft")
                page.locator("#confirm").click()
                empty = snapshot(page)["world"]
                check(style + "-battery-exhaustion-disables-listen", empty["minutes"] == 535 and empty["battery"] == 0
                      and len(empty["reports"]) == 5 and empty["reports"][-1]["id"] == "r14"
                      and page.locator('[data-action="listenDraft"]').is_disabled())

            check("no-page-errors", not errors, errors=errors)
            check("no-external-network", not requests, requests=requests)
        except Exception as exc:
            fatal = str(exc)
            check("audit-completed-without-runner-error", False, error=fatal)
            if args.previews:
                capture(page, "audit-failure")
        finally:
            browser.close()
except Exception as exc:
    startup_error = {
        "phase": "browser_startup" if not browser_started else "browser_infrastructure",
        "type": type(exc).__name__,
        "message": str(exc)
    }

status = "blocked" if startup_error else (
    "passed" if not fatal and source_integrity["exactModelReuse"] and checks
    and all(c["passed"] for c in checks) else "failed"
)

result = {
    "status": status,
    "scope": "Audit plan for exact authored HTML with Playwright set_content and independent WF04/05 outcomes. Execution fields below record what actually ran; blocked startup is not a UI pass. Not product, real-device, screen-reader, or human testing.",
    "plannedScope": {
        "styles": ["a", "b", "c"],
        "workspaces": ["map", "reports"],
        "viewportWidths": [1440, 820, 390, 320],
        "rootTextScales": [1, 1.25, 2],
        "layoutConditions": 72
    },
    "execution": {
        "browserStarted": browser_started,
        "uiDocumentLoaded": ui_document_loaded,
        "executedUiChecks": len(checks),
        "executedLayoutConditions": len(layouts),
        "screenshotsCaptured": len(captures)
    },
    "sourceIntegrity": source_integrity,
    "startupError": startup_error,
    "auditScriptSha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    "htmlGitBlob": hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest(),
    "htmlSha256": hashlib.sha256(raw).hexdigest(),
    "bytes": len(raw), "browser": browser_version,
    "checks": checks, "layouts": layouts, "captures": captures,
    "passed": sum(c["passed"] for c in checks), "total": len(checks),
    "humanParticipants": 0, "pageErrors": errors, "externalRequests": requests,
    "fatalRunnerError": fatal,
    "limitations": [
        "Authored deterministic research model only; no actual game authority or route engine.",
        "Root CSS text scaling at 100/125/200%, not browser zoom or physical mobile devices.",
        "URL-order navigation, actual file navigation, touch, screen readers, and visual preference not validated.",
        "Numeric layout checks do not establish contrast compliance, semantic accessibility, or emotional effect."
    ]
}
args.out.parent.mkdir(parents=True, exist_ok=True)
args.out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({k: result[k] for k in ["status", "htmlGitBlob", "htmlSha256", "bytes", "browser", "execution", "sourceIntegrity", "passed", "total", "fatalRunnerError"]}, ensure_ascii=False))
print(json.dumps({"failures": [c for c in checks if not c["passed"]], "blockedReason": startup_error["message"].split("\n")[0] if startup_error else None}, ensure_ascii=False))
raise SystemExit(0 if status == "passed" else 2 if status == "blocked" else 1)
