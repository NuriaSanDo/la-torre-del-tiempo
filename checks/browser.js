import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import { code, bearings } from "../src/core/puzzles.js";
const server = await preview({ preview: { host: "127.0.0.1" } });
try {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    for (const width of [1280, 800, 1920]) {
      const page = await browser.newPage({
        viewport: { width, height: Math.round((width * 9) / 16) },
        reducedMotion: width === 1280 ? "no-preference" : "reduce",
      });
      page.setDefaultTimeout(2700);
      page.on("pageerror", console.error);
      await page.clock.install();
      await page.goto(server.resolvedUrls.local[0]);
      const state = () =>
        page.evaluate(() => JSON.parse(localStorage.getItem("torre.v2.1")));
      async function click(...labels) {
        for (const label of labels) {
          const el = page.getByRole("button", {
            name: label,
            exact: typeof label === "string",
          });
          try {
            await el.click();
          } catch (e) {
            console.error(label, await page.locator("body").innerText());
            throw e;
          }
        }
      }
      await click("Nueva partida", /Partida 1/, "Bosque encantado", "Tronco");
      await click("← Volver", "Luna", "Estrella", "Rosa", "Tronco");
      const { variant: v, carvings } = (await state()).cycle;
      for (const [i, n] of code(v).entries()) {
        const j = carvings.slots.indexOf(n);
        if (i !== j) {
          await click("Hueco " + (i + 1), "Hueco " + (j + 1));
          [carvings.slots[i], carvings.slots[j]] = [
            carvings.slots[j],
            carvings.slots[i],
          ];
        }
      }
      assert.ok((await state()).cycle.notes.Cofre);
      await click("← Volver", "Cofre", "Pestillo");
      for (const [i, n] of code(v).entries())
        for (let j = 0; j < n; j++) await click("Disco " + (i + 1));
      await click(
        "Pestillo",
        "Hoz",
        "← Volver",
        "Mochila",
        "Hoz oxidada",
        "Seleccionar",
        "Lianas",
        "Santuario",
      );
      assert.equal(await page.locator("#shrine-panel").count(), 1);
      assert.match(await page.locator("output").textContent(), /Dos sellos/);
      await click("Cerrar");
      assert.equal(await page.locator(".notice").isVisible(), false);
      assert.equal((await state()).cycle.room, 5);
      await click(
        "Invernadero",
        "Puerta lateral",
        "Espejo 1",
        "← Volver",
        "Invernadero",
      );
      await click(
        "Espejo 2",
        "Espejo 2",
        "Espejo 2",
        "Espejo 3",
        "Espejo 3",
        "Puerta lateral",
      );
      for (const [i, n] of v.gears.entries())
        await click("Rueda " + (n + 1), "Eje " + (i + 1));
      await click("Compartimento", "← Volver");
      assert.equal(await page.locator("#shrine-panel").count(), 0);
      await click("Santuario");
      const needles = page.locator(".needle");
      const fixed = await page
        .locator('[data-act="Guardián 2"]')
        .elementHandle();
      for (let step = 1; step <= 4; step++) {
        await click("Guardián 2");
        assert.deepEqual(
          await needles.evaluateAll((nodes) =>
            nodes.map((n) => parseFloat(n.style.rotate)),
          ),
          [-90, step * 90 - 90, -90],
        );
        assert.ok(
          await fixed.evaluate(
            (el) => el.isConnected && !el.classList.contains("turn"),
          ),
        );
        assert.deepEqual((await state()).cycle.faces, [0, step % 4, 0]);
      }
      for (const [i, n] of bearings(v).entries())
        for (let j = 0; j < n; j++) await click("Guardián " + (i + 1));
      await page.clock.runFor(2400);
      assert.equal(await page.locator(".eyes.lit").count(), 3);
      assert.equal(await page.locator(".illuminated").count(), 1);
      assert.ok(!(await state()).cycle.song);
      await page.clock.runFor(2400);
      assert.equal((await state()).cycle.song, true);
      await click("Arco", "Piano");
      for (const k of "25314") await page.keyboard.press(k);
      const rescue = await page.locator("dialog p").textContent();
      assert.match(rescue, /Me llamo Elio/);
      await click("Cerrar", "♫ Tiempo", "Sol", "Re", "Fa", "Mi", "Do");
      await page.reload();
      await click("Cargar partida", /Partida 1/);
      assert.equal((await state()).memory.items.length, 2);
      assert.equal((await state()).cycle.room, 0);
      await click("Diario");
      const journal = await page.locator("dialog p").textContent();
      assert.ok(journal.includes(rescue));
      assert.match(journal, /Ciclo 1 · Corazón del bosque/);
      await click("Melodías");
      assert.equal(await page.locator(".staff").count(), 2);
      await click("Pistas del ciclo", "Diario de viaje");
      assert.equal(await page.locator("dialog p").textContent(), journal);
      await click("Cerrar", "Mochila");
      assert.equal(await page.locator(".inventory > *").count(), 9);
      assert.equal(await page.locator(".inventory button").count(), 2);
      await click("Cerrar");

      await page.clock.fastForward(1801000);
      assert.equal((await state()).number, 3);
      console.log(width, "OK");
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  server.httpServer.close();
}
