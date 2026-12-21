import { group, ring, repeat, hit, mark } from "./svg.js";

import { doorBlock } from "../core/navigation.js";
import { carving, hiddenPieces, treeView } from "./tree.js";
import sickleImage from "./bosque/hoz.webp";
import clearing from "./bosque/claro.webp";
import vines from "./bosque/lianas.webp";
import closedChest from "./bosque/cerrado.webp";
import openChest from "./bosque/abierto.webp";

function chest(c, zoom) {
  const size = c.chest ? 650 : 700;
  const image = `<image href="${c.chest ? openChest : closedChest}" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"/>`;
  if (!zoom) return image;
  if (c.chest)
    return (
      image +
      (c.taken
        ? ""
        : hit(
            "Hoz",
            group(
              0,
              -64,
              `<g class="light" transform="rotate(22)">${sickle}</g>`,
              1.26,
            ),
          ))
    );
  return (
    image +
    repeat(3, (i) =>
      hit(
        "Disco " + (i + 1),
        group(
          i * 142 - 142,
          -93,
          ring(0, 0, 59, "#614534") +
            ring(0, 0, 48) +
            carving(c.discs[i], 95) +
            mark(0, -51, "▼", 22),
        ),
      ),
    ) +
    hit("Pestillo", '<path class="forest-zone" d="M-70 0V-30H70V0L0 110Z"/>')
  );
}

function clearingScene(c) {
  const zone = (name, d) => hit(name, `<path class="forest-zone" d="${d}"/>`);
  return (
    `<image href="${clearing}" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>` +
    zone("Tronco", "M380 88H705L755 355 617 472 335 418Z") +
    (c.cut
      ? zone("Lianas", "M950 448V238Q1034 70 1117 238V448Z")
      : hit(
          "Lianas",
          `<image href="${vines}" x="862" y="130" width="350" height="350"/>`,
        )) +
    zone("Piedras", "M705 572Q745 512 824 526Q928 462 993 546L878 590Z") +
    zone("Helechos", "M1080 595L1240 508 1260 636 1110 645Z") +
    hit(
      "Cofre",
      group(
        259,
        470,
        '<ellipse cy="97" rx="119" ry="17" fill="#060b0a" opacity=".54"/>' +
          chest(c, false),
        0.39,
      ),
    ) +
    hiddenPieces(c.carvings)
  );
}
export const sickle = `<image href="${sickleImage}" x="-100" y="-100" width="200" height="200"/>`;
import crossroads from "./bosque/sendero.webp";
import gate from "./bosque/puerta.webp";

// Coordenadas de la ilustración original antes de escalarla al escenario.
function shrineEntrance() {
  return `<defs><clipPath id="shrine-panel">
    <path d="M723 569V380Q724 319 792 298Q804 325 838 325Q873 325 884 298Q949 320 949 380V569Z"/>
  </clipPath></defs>
  <g clip-path="url(#shrine-panel)">
    <image href="${gate}" x="617" y="46" width="439" height="551" preserveAspectRatio="none"/>
    <path d="M837 325V570" stroke="#351608" stroke-width="4"/>
    ${ring(837, 438, 31, "#351e17", "#ce974f")}
    <path d="M826 433V425a11 11 0 0 1 22 0v8" fill="none" stroke="#ffda88" stroke-width="5"/>
    <rect x="820" y="432" width="34" height="24" rx="4" fill="#ffda88"/>
    <path d="M837 441v8" stroke="#482917" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

export function grove(c) {
  if (c.room === 1) return clearingScene(c);
  const locked = doorBlock(c, 3);
  const portal = (name, x, top, width) =>
    hit(
      name,
      `<path class="forest-zone" d="M${x - width} 578V345Q${x - width} 191 ${x} ${top}Q${x + width} 191 ${x + width} 345V578Z"/>`,
    );
  return `<svg width="1280" height="720" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice">
    <image href="${crossroads}" width="1672" height="941"/>
    ${locked ? shrineEntrance() : ""}
    ${portal("Invernadero", 295, 103, 176)}
    ${portal("Santuario", 837, 72, 196)}
    ${portal("Árbol hueco", 1386, 106, 175)}
  </svg>`;
}
export function detail(c, view) {
  if (view === "Cofre") {
    return (
      `<image href="${clearing}" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>
      <rect width="1280" height="720" fill="#030916" opacity=".72"/>` +
      group(640, 360, chest(c, true))
    );
  }
  return treeView(c);
}
