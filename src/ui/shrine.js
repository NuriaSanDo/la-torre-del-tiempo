import { group, hit, mark } from "./svg.js";
import background from "./bosque/santuario.webp";
import statue from "./bosque/guardian.webp";
import dial from "./bosque/brujula.webp";
import needle from "./bosque/flecha.webp";
import rose from "./bosque/rosa-guardian.webp";
import lily from "./bosque/lirio.webp";
import poppy from "./bosque/amapola.webp";
import star from "./bosque/estrella-altar.webp";
import altar from "./bosque/altar.webp";
import songs from "../data/songs.json" with { type: "json" };

const flowers = [rose, lily, poppy];

function guardian(face, i) {
  // La flecha original apunta al este. El estado cero corresponde al norte.
  return hit(
    "Guardián " + (i + 1),
    group(
      342 + i * 298,
      300,
      `
    <ellipse cy="209" rx="136" ry="15" fill="#100c1e99"/>
    <image href="${statue}" x="-153" y="-188" width="312" height="416"/>
    <path class="eyes" d="M-40-81l25 10-2 7-20-9Z M42-81L17-71l2 7 20-9Z"/>
    <image href="${flowers[i]}" x="-53" y="46" width="106" height="106"/>
    <image href="${dial}" x="-59" y="-57" width="118" height="118"/>
    <image class="needle" href="${needle}" x="-52" y="-52" width="104" height="104" style="rotate:${(face - 1) * 90}deg"/>
  `,
    ),
  );
}

export function shrine(c) {
  const notes = songs.Bosque.map((n, i) =>
    group(
      421 + 170 * i,
      670 - n * 21,
      '<ellipse rx="32" ry="22" transform="rotate(-18)" fill="#fff1a7"/><path d="M29 0v-115" stroke="#fff1a7" stroke-width="10"/>',
    ),
  ).join("");
  return `<svg viewBox="0 0 1280 720" class="${c.song ? "revealed" : ""}">
    <image href="${background}" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>
    <defs><linearGradient id="passage" x2="0" y2="1">
      <stop stop-color="#fffad1"/><stop offset="1" stop-color="#55dfef" stop-opacity=".2"/>
    </linearGradient></defs>
    <path class="passage" fill="url(#passage)" d="M1010 404V290Q1047 212 1084 290V404Z"/>
    ${c.faces.map(guardian).join("")}
    ${hit("Estela", '<image href="' + star + '" x="69" y="375" width="132" height="132"/>')}
    ${hit("Altar", group(503, 444, `<image class="lectern" href="${altar}" width="1448" height="1086"/><g class="score">${notes}</g>`, 0.19))}
    ${hit(
      "Arco",
      `<path class="forest-zone" d="M1027 405V278Q1050 191 1100 276V405Z"/>
      <g class="${c.song ? "light" : ""}">${mark(1050, 355, c.song ? "✦" : "◇", 65)}</g>
      ${c.song ? mark(1050, 390, "Entrar", 24) : ""}`,
    )}
  </svg>`;
}
