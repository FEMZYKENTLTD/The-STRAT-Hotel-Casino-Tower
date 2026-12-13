import { chromium } from "playwright";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import binary from "@sparticuz/chromium";
import assert from "node:assert/strict";
const browser = await chromium.launch(
  process.env.BUNDLED_CHROME
    ? { args: binary.args, executablePath: await binary.executablePath() }
    : {},
);
const page = await browser.newPage({ reducedMotion: "reduce" });
page.setDefaultTimeout(8000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = "http://localhost:4173/";
const destination =
  "The STRAT Hotel, Casino & Tower, 2000 Las Vegas Blvd S, Las Vegas, NV 89104";
// Capture new-tab requests without disclosing test input to third parties.
await page.context().route("https://**/*", (route) =>
  route.fulfill({
    status: 200,
    contentType: "text/html",
    body: "test destination",
  }),
);
async function handoff(selector) {
  const [tab] = await Promise.all([
    page.waitForEvent("popup"),
    page.click(selector),
  ]);
  await tab.waitForLoadState();
  const url = new URL(tab.url());
  await tab.close();
  return url;
}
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
        /^(#(home|stay|tower|casino|dining|gallery|visit|explore)$|tel:\+18009986937$|https:\/\/(thestrat.com|maps.app.goo.gl|www.google.com|maps.apple.com)(\/|$))/.test(
          link,
        ),
        link,
      );
  };
  await check();
  assert.equal(
    (await handoff(".heroRoute")).searchParams.get("destination"),
    destination,
  );
  assert.equal(
    (await handoff('footer a[href*="maps/dir"]')).searchParams.get(
      "destination",
    ),
    destination,
  );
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
  const booking = await handoff("form .btn");
  assert.equal(booking.hostname, "reservations.thestrat.com");
  for (const [field, value] of Object.entries({
    Adults_1: "3",
    CheckinDate: "2030-01-01",
    LOS: "2",
  }))
    assert.equal(booking.searchParams.get(field), value);
  await page.fill("input[type=date]:not([name])", "2030-01-01");
  assert.equal(
    await page.locator("form").evaluate((f) => f.checkValidity()),
    false,
  );
  await page.keyboard.press("Escape");
  await page.click('[href="#explore"]');
  await page.click('.tile[href="#stay"]');
  await page.waitForSelector("main .split");
  await page.click("button.featurePhoto");
  await page.click(".rail button:nth-child(2)");
  await page.waitForSelector(".viewer[data-photo=queen]");
  await page.keyboard.press("Escape");
  await check();
  for (const id of ["casino", "tower", "dining", "gallery", "visit", "home"]) {
    if (width < 1024 && id !== "home") await page.click("[aria-label=Menu]");
    await page.click(`header [href="#${id}"]`);
    await page.waitForURL(base + "#" + id);
    await page.waitForTimeout(80);
    await check();
    if (process.env.SHOTS && [390, 1440].includes(width))
      await page.screenshot({ path: `${id}${width}.jpg` });
    if (["casino", "tower", "dining"].includes(id)) {
      await page.click("button.featurePhoto");
      await page.waitForSelector(`dialog .viewer[data-photo=${id}]`);
      await page.click(".rail button:nth-child(2)");
      await page.keyboard.press("Escape");
    }
    if (id === "gallery") {
      await page.getByRole("button", { name: /^Rooms/ }).click();
      assert.equal(await page.locator("button.tile").count(), 2);
      await page.getByRole("button", { name: /^All/ }).click();
      await page.locator("button.tile").first().click();
      await page.keyboard.press("ArrowRight");
      await page.waitForSelector('dialog .viewer[src="stay.webp"]');
      const rail = page.locator(".rail button");
      assert.equal(await rail.count(), 10);
      for (let n = 0; n < 10; n++) {
        await rail.nth(n).click();
        const name = await rail.nth(n).getAttribute("aria-label");
        await page
          .locator(".viewer")
          .evaluate(async (img) => await img.decode());
        assert.equal(await page.locator(".viewer").getAttribute("alt"), name);
        assert.equal(
          await page.locator(".viewer").getAttribute("data-source"),
          "responsive",
        );
      }
      await page.click('[aria-label="Previous slide"]');
      await page.click("[aria-label=Close]");
    }
    if (id === "visit") {
      assert.equal(await page.locator("main a[href^=tel]").count(), 1);
      await page.click(".scan summary");
      for (const [label, mode, flag] of [
        ["Drive", "driving", "d"],
        ["Walk", "walking", "w"],
        ["Transit", "transit", "r"],
      ]) {
        await page.getByRole("button", { name: label, exact: true }).click();
        const google = await handoff(".routing .btn");
        assert.equal(
          google.origin + google.pathname,
          "https://www.google.com/maps/dir/",
        );
        assert.deepEqual(Object.fromEntries(google.searchParams), {
          api: "1",
          destination,
          travelmode: mode,
        });
        const code = PNG.sync.read(
          await page.locator(".scanBody svg").screenshot(),
        );
        const decoded = jsQR(
          new Uint8ClampedArray(code.data),
          code.width,
          code.height,
        );
        assert.equal(
          decoded?.data,
          google.href,
          "QR must match current Google Maps route",
        );
        const apple = await handoff(".mapNote a");
        assert.equal(apple.hostname, "maps.apple.com");
        assert.equal(apple.searchParams.get("dirflg"), flag);
        assert.equal(
          apple.searchParams.get("daddr"),
          "2000 Las Vegas Blvd S, Las Vegas, NV 89104",
        );
      }
      await page
        .context()
        .grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.bringToFront();
      await page.click(".copy");
      await page.waitForSelector('.copy:has-text("Copied")');
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        "2000 Las Vegas Blvd S, Las Vegas, NV 89104",
      );
    }
  }
  console.log(width, "passed");
}
// Simulate the production project mount without relying on SPA fallback from a dev server.
const prefix = "The-STRAT-Hotel-Casino-Tower/";
await page.route(base + prefix + "**", async (route) => {
  const path = route
    .request()
    .url()
    .slice((base + prefix).length);
  if (!/^[a-zA-Z0-9_./-]*$/.test(path) || path.includes(".."))
    return route.abort();
  await route.fulfill({ path: "dist/" + (path || "index.html") });
});
await page.goto(base + prefix + "#gallery");
await page.waitForSelector(".album img");
assert.equal(await page.locator(".album img").count(), 10);
await page.locator(".album img").evaluateAll(async (imgs) =>
  Promise.all(
    imgs.map(async (img) => {
      await img.decode();
      if (
        img.dataset.source !== "responsive" ||
        !img.currentSrc.includes("/The-STRAT-Hotel-Casino-Tower/")
      )
        throw Error(img.currentSrc);
    }),
  ),
);
await page.goto(base + prefix + "#visit");
assert.equal(
  (await handoff(".routing .btn")).searchParams.get("destination"),
  destination,
);
console.log("Project subpath passed");
await page.route("**/*.webp", (route) => route.abort());
await page.goto(base + "#gallery");
await page.waitForFunction(
  () => document.querySelectorAll(".album [data-source=jpeg]").length === 10,
);
await page.evaluate(() =>
  Promise.all([...document.images].map((i) => i.decode())),
);
await page.route("**/*.jpg", (route) => route.abort());
await page.goto(base + "?fail=all#home");
await page.waitForSelector(".hero [data-source=unavailable]");
await page.locator(".hero img").evaluate((img) => img.decode());
assert.equal(
  (await handoff(".heroRoute")).searchParams.get("destination"),
  destination,
);
console.log("WebP and JPEG failure handling passed");
await page.route("**/*.js", (route) => route.abort());
await page.goto(base + "?fail=script");
assert.equal(
  (await handoff('#root a[href*="maps/dir"]')).searchParams.get("destination"),
  destination,
);
console.log("Static directions without JavaScript passed");
await browser.close();
assert.deepEqual(errors, []);
