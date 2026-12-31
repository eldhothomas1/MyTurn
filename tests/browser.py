import functools
import io
import threading
import wave
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(page, url):
    page.goto(url)
    expect(page.locator("#due")).to_have_text("5 due")
    page.locator("#english").fill("Save me some for tomorrow.")
    expect(page.locator("#pronunciation")).to_contain_text("Naalathekku")
    page.locator("#context").fill("Dinner")
    clip = io.BytesIO()
    with wave.open(clip, "wb") as wav:
        wav.setparams((1, 2, 8000, 0, "NONE", ""))
        wav.writeframes(bytes(1600))
    page.locator("#sound").set_input_files({
        "name": "sample.wav", "mimeType": "audio/wav", "buffer": clip.getvalue()
    })
    page.get_by_role("button", name="Save reply").click()
    expect(page.locator("#due")).to_have_text("6 due")
    page.reload()
    page.locator("#cards").select_option(label="Save me some for tomorrow.")
    page.locator("summary").click()
    expect(page.locator("#hint")).to_contain_text("Naalathekku")
    expect(page.locator("#reference")).to_be_visible()
    page.wait_for_function("document.querySelector('#reference').readyState >= 2")
    page.locator("#record").click()
    expect(page.locator("#record")).to_have_text("Stop recording")
    page.wait_for_timeout(400)
    page.locator("#record").click()
    expect(page.locator("#attempt")).to_be_visible()
    page.locator("#got").click()
    expect(page.locator("#due")).to_have_text("5 due")
    page.reload()
    expect(page.locator("#due")).to_have_text("5 due")
    expect(page.locator("#attempt")).to_be_hidden()
    page.locator("#cards").select_option(label="Save me some for tomorrow.")
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator("#remove").click()
    expect(page.locator("#cards option")).to_have_count(5)
    page.reload()
    expect(page.locator("#cards option")).to_have_count(5)

    page.locator("#english").fill("I already ate.")
    expect(page.locator("#suggestion")).to_be_visible()
    page.locator("#english").fill("I got a new job.")
    expect(page.locator("#suggestion")).to_be_hidden()
    page.route("**/api/translate", lambda route: route.fulfill(
        json={"ml": "എനിക്ക് പുതിയ ജോലി കിട്ടി.", "hint": "Enikku puthiya joli kitti."}
    ))
    page.locator("#translate").click()
    expect(page.locator("#pronunciation")).to_have_text("Enikku puthiya joli kitti.")
    page.locator("#save").click()
    expect(page.locator("#cue")).to_have_text("I got a new job.")
    page.reload()
    page.locator("#cards").select_option(label="I got a new job.")
    page.locator("summary").click()
    expect(page.locator("#hint")).to_have_text("Enikku puthiya joli kitti.")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = functools.partial(SimpleHTTPRequestHandler, directory=root)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        try:
            exercise(browser.new_page(), f"http://127.0.0.1:{server.server_port}/practice/")
        finally:
            browser.close()
            server.shutdown()
