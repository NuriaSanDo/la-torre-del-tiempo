import tower from "./torre.webp";
import { group, ring, repeat, hit, mark } from "./svg.js";
import { grove, detail } from "./grove.js";
import { rooms } from "./rooms.js";
import forest from "./puertas/bosque.webp";
import mountain from "./puertas/montana.webp";
import water from "./puertas/agua.webp";
import fortress from "./puertas/fortaleza.webp";
import music from "./puertas/musica.webp";
import time from "./puertas/tiempo.webp";

// El recorte lateral excluye restos de las puertas vecinas en los PNG.
const gates = [
  ["Bosque encantado", forest, 175, 526, 32, 330, 553],
  ["Montaña de los ecos", mountain, 315, 554, 20, 342, 551],
  ["Santuario sumergido", water, 455, 582, 10, 335, 556],
  ["Fortaleza de las sombras", fortress, 825, 582, 0, 334, 574],
  ["Conservatorio musical", music, 965, 554, 0, 326, 554],
  ["Cripta del tiempo", time, 1105, 526, 0, 333, 560],
];

export function towerBackdrop() {
  return `<svg viewBox="0 0 1280 720" aria-hidden="true"><image href="${tower}" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/></svg>`;
}

export function plaza(keys) {
  const portals = gates
    .map(([name, src, x, y, left, width, height]) => {
      const size = Math.min(130 / width, 210 / height);
      return hit(
        name,
        group(
          x,
          y,
          `
      <ellipse rx="68" ry="10" fill="#140f20" opacity=".65"/>
      <svg x="${(-width * size) / 2}" y="${-height * size}" width="${width * size}" height="${height * size}" overflow="hidden"
        viewBox="${left} 0 ${width} ${height}">
        <image href="${src}" height="${height}" width="${src === time ? 333 : 362}"/>
      </svg>
      ${src === forest ? mark(0, 30, "Bosque", 24) : ""}
    `,
        ),
      );
    })
    .join("");
  const locks = repeat(6, (i) =>
    group(
      567 + 30 * i,
      519,
      ring(0, 0, 12, i < keys ? "#237854" : "#231829", "#bb8b52") +
        '<path d="M-2 0a4 4 0 1 1 4 0L4 7H-4Z" fill="#ffe3a3"/>',
    ),
  );
  return `<svg viewBox="0 0 1280 720" class="plaza">
    ${towerBackdrop()}
    ${portals}
    ${hit("Torre del Reloj", '<rect x="530" y="85" width="225" height="430" fill="transparent"/>' + locks)}
    ${hit("Mercado", group(84, 548, ring(0, 0, 34) + mark(0, 12, "⚖", 38) + mark(0, 63, "Mercado", 22)))}
  </svg>`;
}
export function art(s, view) {
  const c = s.cycle,
    r = c.room;
  if (!r && !view)
    return plaza(s.memory.items.filter((i) => i.type === "llave").length);
  if (!view && r === 3) return rooms(c, s.memory.awake);
  const body = view
    ? detail(c, view)
    : [1, 5].includes(r)
      ? grove(c)
      : rooms(c, s.memory.awake);
  return `<svg viewBox="0 0 1280 720"><defs>
 ${[
   [
     "sky",
     [
       "#ae87bf",
       "#559d87",
       "#814842",
       "#7177ab",
       "#9673dc",
       "#6ba3ad",
       "#7fc6a2",
     ][r],
     "#07112a",
   ],
   ["gold", "#fffad1", "#de9044"],
   ["gate", "#beffdf", "#237a81"],
   ["wood", "#945741", "#311e2b"],
 ]
   .map(
     ([id, a, b]) =>
       `<radialGradient id="${id}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`,
   )
   .join("")}
 <radialGradient id="shade"><stop offset=".48" stop-opacity="0"/><stop offset="1" stop-color="#02091c" stop-opacity=".53"/></radialGradient>
<pattern id="fleck" width="181" height="137" patternUnits="userSpaceOnUse">
${repeat(118, (i) => `<path d="M${(i * i * 31) % 181} ${(i * 91) % 137}l${(i % 5) + 1} -.5" stroke="${i % 2 ? "#f7d8af" : "#05091e"}" opacity=".12"/>`)}
</pattern>
<pattern id="grain" width="73" height="210" patternUnits="userSpaceOnUse"><path d="M15 0q68 85 0 210M28 0q68 85 0 210" fill="none" stroke="#dfa773" opacity=".19" stroke-width="4"/></pattern></defs>
 <rect width="1280" height="720" fill="url(#sky)"/><circle cx="912" cy="126" r="63" fill="#fff3cd" class="light"/>
 <path d="M0 400H1280V720H0Z" fill="${r ? "#102b31" : "#252239"}"/>
 ${r ? repeat(36, (i) => `<path d="M${i * 37} 0l${(i % 5) * 21 - 46} 442h${14 + (i % 4) * 10}L${i * 37 + 29} 0Z" fill="#071729" opacity=".48"/>`) : ""}
 ${body}
<g pointer-events="none"><rect width="1280" height="720" fill="url(#fleck)"/><rect width="1280" height="720" fill="url(#shade)"/></g>
 <g class="dust" pointer-events="none">${repeat(130, (i) => `<circle cx="${(i * 733) % 1280}" cy="${(i * i * 113) % 614}" r="${(i % 3) + 0.6}" fill="#ffdf91" opacity="${0.2 + (i % 6) * 0.12}"/>`)}</g></svg>`;
}
