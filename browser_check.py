from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    messages = []
    page.on("console", lambda message: messages.append("console:" + message.type + ":" + message.text))
    page.on("pageerror", lambda error: messages.append("pageerror:" + str(error)))
    response = page.goto("http://127.0.0.1:8081/?v=20261129", wait_until="networkidle", timeout=30000)
    print("status:", response.status if response else None)
    print("items:", page.locator(".item").count())
    print("world:", page.locator("#world").evaluate("e => getComputedStyle(e).transform"))
    print("body:", page.locator("body").inner_text()[:200])
    print("messages:", "\n".join(messages))
    page.screenshot(path="/tmp/portfolio-preview.png")
    browser.close()
