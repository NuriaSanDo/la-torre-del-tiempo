import { group, ring, repeat, hit, mark, door } from "./svg.js";
import p from "../data/puzzles.json" with { type: "json" };
import { doorBlock } from "../core/navigation.js";
import { shrine } from "./shrine.js";

import small from "./bosque/rueda1.webp";
import medium from "./bosque/rueda2.webp";
import large from "./bosque/rueda3.webp";
const wheels = [small, medium, large];
export function gear(x, y, n, run = false) {
  const size = [121, 145, 165][n];
  return group(
    x,
    y,
    `<image class="${run ? "spin" : ""}" href="${wheels[n]}" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"/>`,
  );
}
import greenhouse from "./bosque/invernadero.webp";
import up from "./bosque/arriba.webp";
import left from "./bosque/izquierda.webp";
import right from "./bosque/derecha.webp";

// El indicador apunta en la misma dirección que el haz reflejado.
function mirror(angle, i) {
  const direction = (((angle / 90 + 2) % 4) + 4) % 4;
  const [src, cx, cy] = [
    [up, 540, 925],
    [right, 532, 875],
    [up, 540, 925],
    [left, 535, 895],
  ][direction];
  const image = `<image href="${src}" x="${-cx}" y="${-cy}" width="1086" height="1448"/>`;
  if (direction !== 2) return group(0, 286, image, 0.2);
  return group(
    0,
    286,
    `
    <clipPath id="disk-${i}"><circle r="379"/></clipPath>
    <svg x="-165" y="-925" width="330" height="556" viewBox="-165 -925 330 556" overflow="hidden">${image}</svg>
    <g clip-path="url(#disk-${i})" transform="rotate(180)">${image}</g>`,
    0.2,
  );
}
function glass(c) {
  return (
    `<image href="${greenhouse}" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>
    <defs><radialGradient id="bloom"><stop stop-color="#fff5a8" stop-opacity=".65"/><stop offset="1" stop-color="#ffce58" stop-opacity="0"/></radialGradient></defs>` +
    hit("Puerta lateral", door(1135, 526, 0.94, !doorBlock(c, 2))) +
    repeat(3, (i) => {
      const angle = (c.mirrors[i] - p.rays[i]) * 90;
      const x = [190, 542, 884][i];
      const potX = [207, 541, 898][i] - x;
      const clue =
        angle === 0
          ? `<circle cy="448" r="87" fill="url(#bloom)"/>` +
            ring(potX, 587, 29) +
            mark(potX, 601, "↑→↓←"[c.variant.flowers[i]], 42)
          : "";
      return group(
        x,
        0,
        `
        <g transform="rotate(${angle} 0 286)">
          <path d="M0 286V449" stroke="#fef2a2" stroke-width="6" opacity=".8"/>
          <path d="M-5 286L-45 449H45L5 286Z" fill="#fff5aa" opacity=".22"/>
        </g>
        ${clue}
        ${hit("Espejo " + (i + 1), mirror(angle, i))}`,
      );
    })
  );
}
function works(c) {
  return (
    `<rect x="53" y="71" width="1165" height="557" rx="137" fill="url(#wood)" stroke="#32222c" stroke-width="19"/><rect x="63" y="85" width="1144" height="530" rx="131" fill="url(#grain)"/>
 <path d="M205 319V171H757V319M756 171H1048V344" fill="none" stroke="#d4ab71" stroke-width="12"/>` +
    gear(205, 171, 1, c.open) +
    gear(757, 171, 1, c.open) +
    door(1048, 350, 1.25, c.open) +
    (c.open
      ? hit(
          "Compartimento",
          ring(1048, 335, 74) +
            mark(1048, 354, "↻".repeat(c.variant.offset), 50),
        )
      : "") +
    repeat(3, (i) => {
      const x = 203 + i * 276,
        n = c.variant.gears[i],
        value = c.axes[i];
      return (
        hit(
          "Eje " + (i + 1),
          ring(x, 330, 96, "#281d27", "#8c6049") +
            ring(x, 330, [47, 62, 79][n], "#131828", "#f3d09c") +
            (value == null ? ring(x, 330, 13) : gear(x, 330, value, c.open)),
        ) +
        (!c.collected?.includes(i)
          ? hit("Rueda " + (i + 1), gear(x, 538, i))
          : c.held === i
            ? group(x, 538, ring(0, 0, 85, "#274950") + gear(0, 0, i))
            : "")
      );
    })
  );
}
function heart(awake) {
  return (
    group(
      640,
      307,
      `<g class="spin">${repeat(12, (i) => `<path transform="rotate(${30 * i})" d="M0-257L69-172L-69-172Z" fill="none" stroke="#e0b685" stroke-width="4"/>`)}</g>
 ${ring(0, 0, 176, "url(#gate)")}${hit("Jardinero", `<path d="M-79 148L-36 0H36L79 148Z" fill="#244636" stroke="#bd925c" stroke-width="5"/><circle cy="-24" r="36" fill="#cf9968"/><path d="M-33-19Q0 22 33-19L0 39Z" fill="#e7d4af"/><path d="M-75-45L-32-53L-18-90H25L37-53L75-45Z" fill="#c29448"/>${mark(0, 94, "❧")}`)}
 <g pointer-events="none" class="${awake ? "release" : ""}">${repeat(8, (i) => `<path d="M${i % 2 ? -690 : 690} ${i * 80 - 230}Q${i % 2 ? -210 : 210} ${i * 94 - 366} ${i % 2 ? 70 : -70} ${i * 24 - 23}" stroke="#432b41" stroke-width="21" fill="none"/>`)}</g>`,
    ) +
    hit(
      "Piano",
      group(
        640,
        552,
        `<rect x="-212" y="-64" width="424" height="134" rx="19" fill="url(#wood)" stroke="#c08d5e" stroke-width="10"/>${repeat(5, (i) => `<rect x="${i * 74 - 182}" y="-37" width="69" height="82" fill="#ffe4ae"/>`)}${[1, 2, 4].map((i) => `<rect x="${i * 74 - 197}" y="-37" width="26" height="51" fill="#231c2b"/>`).join("")}`,
      ),
    )
  );
}
export function rooms(c, awake) {
  return c.room === 6
    ? glass(c)
    : c.room === 2
      ? works(c)
      : c.room === 3
        ? shrine(c)
        : heart(awake);
}
