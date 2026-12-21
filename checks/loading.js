import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1" } });
try {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const page = await browser.newPage();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 180,
      downloadThroughput: 350000,
      uploadThroughput: 100000,
    });
    const urls = [];
    page.on("request", (r) => {
      if (r.url().endsWith(".webp"))
        urls.push(new URL(r.url()).pathname.split("/").pop().split("-")[0]);
    });
    const click = (name) =>
      page
        .getByRole("button", { name, exact: typeof name === "string" })
        .click();
    const saved = () =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("torre.v2.1")).cycle.remaining,
      );
    const bar = page.getByRole("progressbar");
    await page.goto(server.resolvedUrls.local[0], {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector(
      '[role=progressbar]:not([aria-valuenow="0"]):not([aria-valuenow="100"])',
    );
    console.log("Progreso inicial", await bar.getAttribute("aria-valuenow"));
    await click("Nueva partida");
    assert.deepEqual(urls.sort(), [
      "agua",
      "aviso",
      "bosque",
      "fortaleza",
      "montana",
      "musica",
      "tiempo",
      "torre",
    ]);
    await click(/Partida 1/);
    await cdp.send("Network.setBlockedURLs", { urls: ["*claro-*.webp"] });
    await click("Bosque encantado");
    await page.getByText("Reintentar").waitFor();
    await page.waitForTimeout(3300);
    const before = await saved();
    await page.waitForTimeout(3150);
    assert.equal(await saved(), before);
    await cdp.send("Network.setBlockedURLs", { urls: [] });
    await click("Reintentar");
    await bar.waitFor({ state: "hidden" });
    assert.ok(Math.abs(before - (await saved())) < 200);
    assert.equal(urls.filter((u) => u === "lianas").length, 1);
    const count = urls.length;
    await click("Plaza");
    await click("Bosque encantado");
    await page.getByRole("button", { name: "Tronco" }).waitFor();
    assert.equal(urls.length, count);
    console.log("OK", urls, before);
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
