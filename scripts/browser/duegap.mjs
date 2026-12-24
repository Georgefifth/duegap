import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const [url, dir] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [device, width, height] of [
    ["desktop", 1366, 625],
    ["mobile", 390, 760],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const shot = (name) =>
      page.screenshot({ path: dir + "/" + device + name + ".png" });
    const start = Date.now();
    await page.goto(url);
    await page.waitForSelector("#request", { timeout: 5000 });
    await page.evaluate(() => document.fonts.ready);
    const body = () => page.locator("body").innerText();
    await shot("");
    const initial = await body();
    assert(
      initial.includes("310") &&
        initial.includes("890") &&
        initial.includes("190") &&
        initial.includes("120"),
    );
    assert(Date.now() - start < 10000);
    assert((await page.locator("#request").boundingBox()).y < height);
    const fill = (id, v) => page.locator("#" + id).fill(v);
    await fill("cash", "200");
    await fill("invoice", "900");
    await fill("settlement", "2027-02-20");
    await page.click("#add");
    for (const [i, amount] of ["140", "90", "160"].entries()) {
      const fields = page.locator(".bill").nth(i).locator("input");
      await fields.nth(0).fill(["Supplies", "Internet", "Travel"][i]);
      await fields.nth(1).fill(amount);
      await fields.nth(2).fill("2027-02-" + [16, 17, 19][i]);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(350);
    await shot("-result");
    const custom = await body();
    assert(custom.includes("190") && custom.includes("710"));
    await page.click("#request");
    await shot("-request");
    await page.click("#copy");
    await page.waitForTimeout(300);
    const message = await page.evaluate(() => navigator.clipboard.readText());
    assert(
      ["190", "710", "17", "20"].every((s) => message.includes(s)) &&
        !/Travel|Internet|Supplies|\$200/.test(message),
    );
    await page.keyboard.press("Escape");
    await page.locator(".bill").last().locator("button").last().click();
    const removal = await body();
    assert(removal.includes("30") && removal.includes("870"));
    await fill("cash", "");
    const error = await body();
    assert(!(await page.locator("#request").isVisible()));
    await fill("cash", "200");
    await page.waitForSelector("#request");
    fs.writeFileSync(
      dir + "/" + device + ".txt",
      [
        initial,
        custom,
        message,
        removal,
        error,
        "Recovered after restoring cash",
      ].join("\n---\n"),
    );
    await page.close();
  }
} finally {
  await browser.close();
}
