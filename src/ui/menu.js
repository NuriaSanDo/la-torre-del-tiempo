import { load, remove } from "../core/save.js";
import { volumes } from "../core/audio.js";
import scenes from "../data/scenes.json" with { type: "json" };
import { towerBackdrop } from "./art.js";
import { cachedImages } from "./preload.js";
const prefKey = "torre.preferences";
export const prefs = {
  music: 70,
  effects: 60,
  size: 100,
  highlight: false,
  tips: false,
  reduce: false,
  ...JSON.parse(localStorage.getItem(prefKey) || "{}"),
};
function apply() {
  Object.assign(volumes, prefs);
  document.documentElement.style.setProperty("--size", prefs.size / 100);
  document.body.classList.toggle("show", prefs.highlight);
  document.body.classList.toggle("still", prefs.reduce);
}
apply();
export function menus({ main, popup, button, start, refresh }) {
  function options() {
    const box = popup("Opciones");
    box.className = "settings";
    for (const [key, text] of Object.entries({
      music: "Música",
      effects: "Efectos",
      size: "Tamaño de interfaz",
      highlight: "Mostrar objetos interactivos",
      tips: "Nombres al explorar",
      reduce: "Reducir movimiento",
      fast: "Prueba de 60 s · próximo ciclo",
    })) {
      const label = document.createElement("label"),
        control = document.createElement("input");
      label.textContent = text;
      if (typeof prefs[key] === "number") {
        control.type = "range";
        control.min = key === "size" ? 85 : 0;
        control.max = key === "size" ? 125 : 100;
        control.value = prefs[key];
      } else {
        control.type = "checkbox";
        control.checked = !!prefs[key];
      }
      control.oninput = () => {
        prefs[key] =
          control.type === "range" ? +control.value : control.checked;
        localStorage.setItem(prefKey, JSON.stringify(prefs));
        apply();
        if (key === "tips") refresh();
      };
      label.append(control);
      box.append(label);
    }
    button(box, "Pantalla completa", async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        popup("Pantalla completa", "No disponible en esta ventana.");
      }
    });
  }
  function slots(create) {
    const box = popup(create ? "Nueva partida" : "Cargar partida");
    for (const id of [1, 2, 3]) {
      const data = load(id),
        row = document.createElement("div");
      row.className = "slot";
      box.append(row);
      const minutes = data ? Math.floor(data.played / 60000) : 0;
      const info = data
        ? `${scenes[data.cycle.room]} · Ciclo ${data.number}\n${Math.floor(minutes / 60)} h ${minutes % 60} min · ${data.memory.items.filter((i) => i.type === "llave").length} llaves · ${data.memory.items.filter((i) => i.type === "máscara").length} máscaras\n${data.saved ? new Date(data.saved).toLocaleString() : "Partida anterior"}`
        : "Vacía";
      const b = button(row, "Partida " + id + " · " + info, () => {
        if (!create || !data || confirm("¿Sobrescribir la partida " + id + "?"))
          start(id, create ? null : data);
      });
      b.disabled = !create && !data;
      if (data)
        button(row, "Eliminar", () => {
          if (confirm("¿Eliminar la partida " + id + "?")) {
            remove(id);
            render();
            slots(create);
          }
        });
    }
  }
  function render() {
    main.innerHTML =
      cachedImages(towerBackdrop()) +
      "<article><small>✦　 CRÓNICAS DE LA CIUDAD　 ✦</small><h1>La Torre del Tiempo</h1><nav></nav></article>";
    main.querySelector("svg").inert = true;
    const panel = main.querySelector("nav");
    const latest = [1, 2, 3]
      .map((id) => ({ id, data: load(id) }))
      .filter((a) => a.data)
      .sort((a, b) => (b.data.saved || 0) - (a.data.saved || 0))[0];
    button(panel, "Continuar", () => start(latest.id, latest.data)).disabled =
      !latest;
    button(panel, "Nueva partida", () => slots(true));
    button(panel, "Cargar partida", () => slots(false));
    button(panel, "Opciones", options);
    if (window.desktop?.electron) button(panel, "Salir", () => window.close());
  }
  return { render, options };
}
