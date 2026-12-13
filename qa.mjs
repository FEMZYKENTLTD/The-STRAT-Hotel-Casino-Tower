import { chromium } from "playwright";
import binary from "@sparticuz/chromium";
import assert from "node:assert/strict";
const browser = await chromium.launch(
  process.env.BUNDLED_CHROME
    ? { args: binary.args, executablePath: await binary.executablePath() }
    : {},
);
const page = await browser.newPage({ reducedMotion: "reduce" });
page.setDefaultTimeout(3000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = "http://localhost:4173/";
for (const width of [1440, 390, 320, 768, 1024]) {
  await page.setViewportSize({ width, height: 915 });
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  const check = async () => {
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${width}: overflow ${page.url()}`,
    );
    await page.evaluate(() =>
      Promise.all([...document.images].map((i) => i.decode())),
    );
    for (const link of await page
      .locator("a")
      .evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href"))))
      assert(
        /^(#(home|stay|tower|casino|dining|gallery|visit|explore)$|tel:\+18009986937$|https:\/\/(thestrat.com|maps.app.goo.gl|www.google.com)(\/|$))/.test(
          link,
        ),
        link,
      );
  };
  await check();
  for (let n = 0; n < 4; n++) {
    await page.click('[aria-label="Next slide"]');
    await check();
  }
  await page.click("header .btn");
  await page.waitForSelector("dialog");
  await page.fill("input[name=CheckinDate]", "2030-01-01");
  await page.fill("input[type=date]:last-of-type:not([name])", "2030-01-03");
  await page.selectOption("select", "3");
  assert.equal(await page.locator("input[name=LOS]").inputValue(), "2");
  assert.equal(
    await page.locator("form").getAttribute("action"),
    "https://reservations.thestrat.com/rooms",
  );
  assert(
    await page.evaluate(() => document.querySelector("form").checkValidity()),
  );
  await page.keyboard.press("Escape");
  await page.click('[href="#explore"]');
  await page.click('.tile[href="#stay"]');
  await page.waitForSelector("main .split");
  await check();
  for (const id of ["casino", "tower", "dining", "gallery", "visit", "home"]) {
    if (width < 1024 && id !== "home") await page.click("[aria-label=Menu]");
    await page.click(`header [href="#${id}"]`);
    await page.waitForURL(base + "#" + id);
    await page.waitForTimeout(80);
    await check();
    if (id === "gallery") {
      await page.locator("button.tile").first().click();
      await page.keyboard.press("ArrowRight");
      await page.waitForSelector('dialog img[src="stay.webp"]');
      await page.click('[aria-label="Previous slide"]');
      await page.click("[aria-label=Close]");
    }
    if (id === "visit")
      assert.equal(await page.locator("main a[href^=tel]").count(), 1);
  }
  console.log(width, "passed");
}
await browser.close();
assert.deepEqual(errors, []);
