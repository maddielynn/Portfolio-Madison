from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto("http://127.0.0.1:8081/?v=scalecheck", wait_until="networkidle")

    items = page.locator(".item")
    print("count", items.count())

    first = items.first.bounding_box()
    if first:
        page.mouse.move(first["x"] + first["width"] / 2, first["y"] + first["height"] / 2)
        page.wait_for_timeout(300)

        transforms = [items.nth(i).evaluate("e => getComputedStyle(e).transform") for i in range(items.count())]
        print("first_transform", transforms[0])
        print("scaled_images", sum(1 for value in transforms if value != "matrix(1, 0, 0, 1, 0, 0)"))

    page.mouse.move(10, 10)
    page.wait_for_timeout(300)
    print("reset_transform", items.first.evaluate("e => getComputedStyle(e).transform"))
    browser.close()
