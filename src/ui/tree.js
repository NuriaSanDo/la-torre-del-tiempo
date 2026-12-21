import { group, hit, mark, repeat } from "./svg.js";
import { carvings, code, landmarks } from "../core/puzzles.js";
import trunk from "./bosque/tronco.webp";
import moon from "./bosque/luna.webp";
import star from "./bosque/estrella.webp";
import rose from "./bosque/rosa.webp";

const artwork = [moon, star, rose];
const sites = [
  [
    421,
    450,
    "M-36 0Q-16-37 5 0ZM-20 1l-4 18h13l-3-18M4 5Q20-23 36 5ZM17 6v13h8L22 6",
  ],
  [839, 543, "M-39 14L-32-3-15-9 0 2 7 15ZM-4-4L7-18 25-16 39 12H12M9-12l10 4"],
  [
    1166,
    561,
    "M-17 20Q-6-6 28-21M-12 12L-34-4-7 5M-4 2L-15-18 3-4M7-8L8-23 14-13M-10 10L18 11 0 2M5-3L31 1 14-10",
  ],
  [
    691,
    493,
    "M0 21V2Q-22 11-11-7Q-29-21-6-17Q0-34 7-16Q27-20 12-6Q21 10 0 2M0 18Q4 6 22 7Q15 19 0 18M-4-9a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  ],
  [
    900,
    298,
    "M-28 21V-4Q-28-19 0-26Q28-19 28-4V21H18V-4Q18-14 0-18Q-18-14-18-4V21ZM-33-4H-13M13-4H33",
  ],
  [
    545,
    475,
    "M-15-23Q-10 8-40 16L-15 12-23 23 0 9 23 23 14 10 40 16Q12 4 16-23M-4-10L-7 3M5-17L8 4",
  ],
];

export function carving(id, size) {
  return `<image href="${artwork[id]}" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"/>`;
}
export function hiddenPieces({ places, found }) {
  return repeat(3, (i) => {
    if (found.includes(i)) return "";
    const [x, y] = sites[places[i]];
    return hit(
      carvings[i],
      group(x, y, `<circle r="32" fill="transparent"/>` + carving(i, 52)),
    );
  });
}

export function treeView(c) {
  const { places, found, slots, selected } = c.carvings;
  const solved = !!c.notes.Cofre;
  const order = code(c.variant);
  const points = [
    [640, 257],
    [496, 461],
    [784, 461],
  ];
  const guide = order
    .map((id, i) => {
      const site = places[id];
      return group(
        163,
        213 + i * 133,
        `
      <path d="${sites[site][2]}" stroke="#ffda91" stroke-width="3" stroke-linejoin="round" fill="none"/>
      ${mark(0, 53, i + 1 + " · " + landmarks[site], 24)}
      ${found.includes(id) ? group(88, 0, carving(id, 70)) : ""}
    `,
      );
    })
    .join("");
  return `<image href="${trunk}" x="160" width="960" height="720"/>
    <rect x="28" y="106" width="270" height="483" rx="22" fill="#0b1325ed" stroke="#d8ae68" stroke-width="3"/>
    ${mark(163, 156, "Tallas · " + found.length + "/3", 32)}
    ${guide}
    ${points
      .map(([x, y], i) =>
        hit(
          "Hueco " + (i + 1),
          group(
            x,
            y,
            `
      <circle r="99" fill="transparent" stroke="${solved ? "#ffe09b" : selected === i ? "#8bffef" : "transparent"}" stroke-width="6"/>
      ${slots.length ? carving(slots[i], 201) : ""}
      <circle cy="-96" r="18" fill="#161425" stroke="#deb26c" stroke-width="2"/>
      ${mark(0, -88, i + 1, 24)}
    `,
          ),
        ),
      )
      .join("")}
    <rect x="316" y="583" width="648" height="53" rx="16" fill="#080f21eb" stroke="#c19053"/>
    ${mark(640, 618, c.notes.Cofre || (slots.length ? "Pulsa dos huecos para intercambiar las tallas" : "Busca las tallas en los lugares del claro"), 26)}
  `;
}
