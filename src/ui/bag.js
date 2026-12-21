import { inventory } from "../core/inventory.js";
import { sickle } from "./grove.js";
import { gear } from "./rooms.js";
const drawings = {
  hoz: sickle,
  rueda: gear(0, 0, 2),
  mask: '<path d="M-83-73L0-35L83-73L66 25L0 85L-66 25Z" fill="#41876a" stroke="#e9c477" stroke-width="8"/><path d="M-62-21L-9-1L-30 20ZM62-21L9-1L30 20Z" fill="#0f2432"/>',
  key: '<g transform="rotate(40)"><path d="M0-29V80H35M0 49H24" stroke="#ffd484" stroke-width="17" fill="none"/><circle cy="-49" r="32" fill="none" stroke="#e6ac58" stroke-width="16"/></g>',
};
export const icon = (id) =>
  `<svg viewBox="-100 -100 200 200" aria-hidden="true">${drawings[id]}</svg>`;
export function bag(s, selected, { popup, button, choose }) {
  const items = inventory(s);
  const box = popup("Inventario", items.length ? "" : "Mochila vacía");
  box.className = "inventory";
  for (const item of items) {
    const b = button(
      box,
      item.name,
      () => {
        const detail = popup(
          item.name,
          item.description + (item.used ? " · Ya utilizada" : ""),
        );
        detail.insertAdjacentHTML("beforebegin", icon(item.id));
        button(
          detail,
          item.id === selected ? "Deseleccionar" : "Seleccionar",
          () => choose(item.id === selected ? null : item.id),
        );
      },
      selected === item.id ? "chosen" : "",
    );
    b.insertAdjacentHTML("afterbegin", icon(item.id));
  }
  for (let i = items.length; i < 9; i++) {
    box.insertAdjacentHTML("beforeend", '<span aria-hidden="true">✦</span>');
  }
}
