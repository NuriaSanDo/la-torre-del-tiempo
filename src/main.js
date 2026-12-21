import "./ui/style.css";
import "./ui/theme.css";
import { glyph, openJournal } from "./ui/book.js";
import scenes from "./data/scenes.json" with { type: "json" };
import songs from "./data/songs.json" with { type: "json" };

import dialogue from "./data/dialogues.json" with { type: "json" };
import { art, plaza } from "./ui/art.js";
import { prepareScene, cachedImages } from "./ui/preload.js";

import { input } from "./core/input.js";
import { lockGears, play } from "./core/audio.js";
import { travel, inspection, previous } from "./core/navigation.js";
import { fresh, reset } from "./core/state.js";
import { skyClock, updateSkyClock } from "./ui/sky-clock.js";
import { left, pause } from "./core/clock.js";
import { load, save } from "./core/save.js";
import { carvings, solve } from "./core/puzzles.js";
import { interact } from "./core/game.js";

const main = document.querySelector("main"),
  modal = document.querySelector("dialog");
let s,
  active = false,
  selected,
  note;
const receive = input((i) => {
  if (active && modal.open) note?.(i);
});
const melody = (name) => songs[name].map((i) => songs.notes[i]).join(" · ");
function button(parent, label, fn, cls = "") {
  const b = document.createElement("button");
  b.textContent = label;
  b.className = cls;
  b.onclick = () => {
    if (!expired()) fn();
  };
  parent.append(b);
  return b;
}
function close() {
  modal.close();
  note = null;
}
function popup(title, text = "") {
  close();
  modal.innerHTML = "<h2></h2><p></p><section></section>";
  modal.querySelector("h2").textContent = title;
  modal.querySelector("p").textContent = text;
  button(modal, "Cerrar", close, "close");
  modal.showModal();
  return modal.querySelector("section");
}

import { menus, prefs } from "./ui/menu.js";
import { bag, icon } from "./ui/bag.js";
import { bind } from "./ui/svg.js";
const zoom = inspection();
const menu = menus({
  main,
  button,
  popup,
  start,
  refresh: () => active && draw(),
});
let slot, timer;
function persist() {
  if (!active) return;
  try {
    save(s, slot);
  } catch {
    message("No se pudo guardar la partida en este navegador.");
  }
}
function start(id, data) {
  close();
  slot = id;
  s = data || fresh();
  if (!data && prefs.fast) {
    s.fast = true;
    s.number = 0;
    reset(s);
  }
  s.cycle.start = Date.now();
  active = true;
  selected = null;
  zoom.clear();
  draw("arrive");
}
function leave() {
  persist();
  active = false;
  close();
  menu.render();
}
function message(text) {
  clearTimeout(timer);
  const out = main.querySelector("output");
  if (!out) return;
  const panel = out.parentElement;
  const previous = document.activeElement;
  function dismiss(restoreFocus = false) {
    clearTimeout(timer);
    panel.hidden = true;
    out.textContent = "";
    panel.querySelector("button")?.remove();
    if (restoreFocus && previous?.isConnected)
      previous.focus({ preventScroll: true });
  }
  panel.classList.toggle("in-clearing", s.cycle.room === 1 && !zoom.current);
  panel.hidden = false;
  out.textContent = text;
  panel.querySelector("button")?.remove();
  const closeNotice = button(panel, "Cerrar", () => dismiss(true));
  timer = setTimeout(() => {
    if (!closeNotice.matches(":focus, :hover")) dismiss();
  }, 4900);
}
function rewind() {
  close();
  selected = null;
  zoom.clear();
  s.played += Math.max(0, Date.now() - s.cycle.start);
  s.fast = !!prefs.fast;
  reset(s);
  draw("rewind");
  message(
    "El ciclo vuelve a empezar. Conservas tus recuerdos, máscaras y llaves.",
  );
}
function expired() {
  if (active && !left(s.cycle)) {
    rewind();
    return true;
  }
  return false;
}
function piano(name) {
  const seq = [];
  const box = popup(
    "Canción del " + name,
    name === "Tiempo" ? melody(name) : "Las teclas de marfil esperan. · 1 – 5",
  );
  const out = modal.querySelector("p");
  note = (i) => {
    if (expired()) return;
    play(i);
    seq.push(i);
    out.textContent = seq.map((n) => songs.notes[n]).join(" · ");
    if (seq.length !== songs[name].length) return;
    if (!solve(s, name, seq)) {
      seq.length = 0;
      out.textContent = "Las notas se desvanecen.";
      return;
    }
    if (name === "Tiempo") return rewind();
    close();
    draw("awake");
    popup("Elio despierta", dialogue.awake);
    modal.querySelector("section").innerHTML = icon("mask") + icon("key");
  };
  songs.notes.forEach((label, id) =>
    button(box, label, () => receive({ action: "note", id }), "ivory"),
  );
  button(modal, "Borrar secuencia", () => {
    seq.length = 0;
    out.textContent = "…";
  });
}
function back() {
  if (!zoom.back()) travel(s, previous[s.cycle.room]);
  draw("depart");
}
async function awakenGuardians(svg) {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  main.inert = true;
  main.querySelector(".notice").hidden = true;
  svg.classList.add("awakening");
  await wait(250);
  for (const eyes of svg.querySelectorAll(".eyes")) {
    if (!svg.isConnected) return;
    eyes.classList.add("lit");
    await wait(300);
  }
  if (!svg.isConnected) return;
  lockGears();
  await wait(800);
  if (!svg.isConnected) return;
  svg.classList.add("illuminated");
  songs.Bosque.forEach((v, i) => play(v, i * 0.45));
  await wait(1100);
  if (!svg.isConnected) return;
  svg.classList.add("opening");
  await wait(1500);
  if (!svg.isConnected || expired()) return;
  interact(s, "Altar");
  draw();
  message(
    "Canción del Bosque　" + melody("Bosque") + "　·　Guardada en el diario",
  );
}
async function explore(name) {
  if (expired()) return;
  const c = s.cycle,
    room = c.room;
  if (room === 3 && c.song && name.startsWith("Guardián ")) return;
  if (["Tronco", "Cofre"].includes(name)) {
    zoom.enter(name);
    draw("arrive");
    return;
  }
  if (
    selected &&
    !carvings.includes(name) &&
    name !== "Lianas" &&
    !name.startsWith("Hueco ")
  ) {
    message("Ese objeto no encaja aquí. Puedes deseleccionarlo en la mochila.");
    return;
  }
  if (name === "Piano" && !s.memory.awake) return piano("Bosque");
  const response = interact(s, name, selected);

  if (c.room !== room) selected = null;
  const rejected = name === "Pestillo" && !c.chest;
  if (/^(Pestillo|Eje|Espejo|Disco|Guardián)/.test(name))
    play(rejected ? 0 : 2, 0, true);
  if (name.startsWith("Guardián ") && room === 3 && !c.song) {
    const needle = main.querySelector(`[data-act="${name}"] .needle`);
    const degrees = parseFloat(needle.style.rotate);
    needle.style.rotate = `${degrees + 90}deg`;
    persist();
    if (c.aligned) return awakenGuardians(needle.ownerSVGElement);
    message(response);
    return;
  }
  await draw(c.room !== room ? "arrive" : rejected ? "shake" : "");
  const target = Array.from(main.querySelectorAll(".hit")).find(
    (el) => el.dataset.act === name,
  );
  if (target) {
    target.focus({ preventScroll: true });
    if (/^(Disco|Espejo)/.test(name)) target.classList.add("turn");
  }
  if (response?.listen) {
    songs.Bosque.forEach((v, i) => play(v, i * 0.45));
    message(
      "Canción del Bosque　" + melody("Bosque") + "　·　Guardada en el diario",
    );
  } else if (response) message(response);
}
let loading = false;
async function draw(animation = "") {
  const c = s.cycle;
  const scene = art(s, zoom.current);
  const pending = prepareScene(scene);
  if (pending) {
    loading = main.inert = true;
    if (c.start != null) s.played += Math.max(0, Date.now() - c.start);
    pause(c);
    await pending;
    c.start = Date.now();
    loading = false;
  }
  main.inert = false;
  main.innerHTML =
    cachedImages(scene) +
    `<header>${skyClock}<b>${zoom.current || scenes[c.room]}</b><span><i aria-label="Vida">♥</i> ${c.hp}　${glyph("key")}Llaves ${s.memory.items.filter((i) => i.type === "llave").length}/6</span></header><div class="notice" hidden><output aria-live="polite"></output></div><footer></footer>`;
  updateSkyClock(main, c, s.fast);
  const svg = main.querySelector("svg"),
    head = main.querySelector("header"),
    foot = main.querySelector("footer");
  if (animation) svg.classList.add(animation);
  bind(svg, explore, prefs.tips);
  button(head, "Menú", () => {
    const box = popup("Menú", "El reloj sigue en marcha.");
    button(box, "Opciones", menu.options);
    button(box, "Guardar y salir", leave);
  });
  head.lastElementChild.insertAdjacentHTML("beforeend", glyph("menu"));
  if (c.room) button(foot, "← Volver", back);
  if (c.room && !zoom.current)
    button(foot, "Plaza", () => {
      selected = null;
      travel(s, 0);
      draw("depart");
    });
  const pack = button(
    foot,
    "Mochila",
    () =>
      bag(s, selected, {
        popup,
        button,
        choose: (id) => {
          selected = id;
          close();
          draw();
        },
      }),
    selected ? "chosen" : "",
  );
  pack.insertAdjacentHTML(
    "afterbegin",
    selected ? icon(selected) : glyph("pack"),
  );
  button(foot, "♫ Tiempo", () => piano("Tiempo"));
  const diary = button(foot, "Diario", () =>
    openJournal(s, popup, button, songs, melody),
  );
  diary.insertAdjacentHTML("afterbegin", glyph("book"));
  persist();
  if (c.room === 3 && c.aligned && !c.song) awakenGuardians(svg);
}
document.addEventListener("keydown", (e) => {
  if (!active || loading || modal.open) return;
  if (e.key === "Escape" && zoom.current) back();
  if (e.key.toLowerCase() === "h") document.body.classList.add("peek");
});
const unpeek = () => document.body.classList.remove("peek");
window.addEventListener("blur", unpeek);
document.addEventListener("keyup", unpeek);
setInterval(() => {
  if (active && !loading && !expired()) updateSkyClock(main, s.cycle, s.fast);
}, 200);
setInterval(persist, 3000);
window.addEventListener("pagehide", persist);
main.inert = true;
prepareScene(plaza(0)).then(() => {
  main.inert = false;
  menu.render();
});
