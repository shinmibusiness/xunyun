const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
(async () => {
  require("fs").mkdirSync("raw", { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1250, height: 900 },
    });
    page.setDefaultTimeout(30000);
    page.on("pageerror", console.error);
    await page.goto(
      require("url").pathToFileURL(require("path").resolve("index.html")).href,
    );
    assert.equal(await page.inputValue("#word"), "");
    assert.equal(await page.locator("main").isVisible(), false);
    await page.waitForSelector("#word:focus");
    await page.keyboard.insertText("家");
    await page.keyboard.press("Enter");
    assert.equal(
      await page.locator("article span").filter({ hasText: "成语" }).count(),
      0,
    );
    assert.equal(await page.locator("article em").first().innerText(), "华");
    console.log(await page.locator("nav").innerText());
    assert.equal(
      await page.locator(".line").first().innerText(),
      "粗缯大布裹生涯，腹有诗书气自华。",
    );
    assert.equal(await page.evaluate(() => index.has(undefined)), false);
    await page.screenshot({ path: "raw/desktop.png" });
    await page.check("#tone");
    assert.equal(
      await page.locator(".line").first().innerText(),
      "停车坐爱枫林晚，霜叶红于二月花。",
    );
    await page.uncheck("#tone");
    for (const t of ["唐诗", "宋词", "成语", "宋诗"]) {
      await page.locator("nav button").filter({ hasText: t }).click();
      assert.equal(await page.locator("article span").first().innerText(), t);
    }
    await page.locator("#more").click();
    assert.equal(await page.locator("article").count(), 60);
    for (const k of [
      "家",
      "水",
      "微",
      "文",
      "翁",
      "行",
      "月",
      "雪",
      "风",
      "春",
      "爱",
      "远",
      "夜",
      "云",
      "光",
      "知",
      "鱼",
      "林",
      "天",
      "唐",
      "心",
      "牛",
      "酒",
      "有",
      "花",
      "空",
      "江",
    ]) {
      await page.fill("#word", k);
      await page.press("#word", "Enter");
      assert.ok(await page.locator("article").count(), k);
      if (k === "行") {
        await page.locator("#sounds button").nth(1).click();
        assert.match(await page.locator("#info").innerText(), /唐韵/);
      }
    }
    await page.setViewportSize({ width: 360, height: 800 });
    await page.locator("aside button").first().click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: "raw/mobile.png" });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.fill("#word", "中国");
    await page.press("#word", "Enter");
    assert.equal(await page.locator("article").count(), 0);
    console.log("passed");
  } finally {
    await browser.close();
  }
})();
