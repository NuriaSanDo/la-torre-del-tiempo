export const repeat = (n, fn) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
export const group = (x, y, content, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${content}</g>`;
export const mark = (x, y, t, size = 44, color = "#ffdb90") =>
  `<text x="${x}" y="${y}" font-family="Segoe UI Symbol, serif" font-size="${size}" text-anchor="middle" fill="${color}">${t}</text>`;
export const hit = (name, body) =>
  `<g class="hit" role="button" tabindex="0" aria-label="${name}" data-act="${name}">${body}</g>`;
export function bind(svg, act, tips) {
  for (const el of svg.querySelectorAll(".hit")) {
    if (tips)
      el.insertAdjacentHTML("afterbegin", `<title>${el.dataset.act}</title>`);
    el.onclick = () => act(el.dataset.act);
    el.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        act(el.dataset.act);
      }
    };
  }
}
export const ring = (x, y, r, fill = "#142236", stroke = "#c59c61") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="5"/>`;

import closedDoor from "./bosque/puerta.webp";
export const door = (x, y, k = 1, open = false) =>
  group(
    x,
    y,
    open
      ? '<path d="M-83 99V-40Q-83-110 0-145Q83-110 83-40V99Z" fill="url(#gate)" stroke="#ad895c" stroke-width="15"/>'
      : `<image href="${closedDoor}" x="-92" y="-162" width="184" height="276"/>`,
    k,
  );
