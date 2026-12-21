const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const arch = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-57 60V-25Q-57-75 0-98Q57-75 57-25V60Z" fill="#12172c" stroke="#847366" stroke-width="12"/><path d="M-45 60V-24Q-45-67 0-82Q45-67 45-24V60Z" fill="url(#gate)" stroke="#ffda88" stroke-width="3"/></g>`;
export function city() {
  return (
    repeat(31, (i) => {
      const h = 65 + ((i * 47) % 160);
      return `<g transform="translate(${i * 41} ${427 - h})"><rect width="61" height="${h}" fill="#192039"/><path d="M-6 0L30 -${h * 0.43}L67 0Z" fill="#11192f" stroke="#645173"/>${repeat(6, (j) => `<rect x="${10 + (j % 3) * 16}" y="${10 + Math.floor(j / 3) * 26}" width="5" height="13" fill="#ffb965" opacity="${((i * j + 3) % 7) / 8}"/>`)}</g>`;
    }) +
    `<path d="M525 446L560 143H720L755 446Z" fill="#27243c" stroke="#b48b60" stroke-width="6"/><path d="M533 150L600 85L640 0L680 85L747 150Z" fill="#171c34" stroke="#d6a86a" stroke-width="4"/>
 ${repeat(5, (i) => `<rect x="${572 + i * 31}" y="148" width="12" height="260" fill="#ce9456"/>`)}
 <g transform="translate(640 200)"><circle r="101" fill="#15192c" stroke="#866149" stroke-width="14"/><circle r="86" fill="url(#gold)" stroke="#ffe599" stroke-width="4"/>
 ${repeat(60, (i) => `<path transform="rotate(${6 * i})" d="M0-82v${i % 5 ? 6 : 18}" stroke="#42263b" stroke-width="${i % 5 ? 2 : 6}"/>`)}
 <path d="M-44-31L0 0L35-55" stroke="#372339" stroke-width="8" fill="none"/></g>${arch(640, 383, 0.9)}
 ${repeat(8, (i) => `<ellipse cx="640" cy="650" rx="${120 + i * 108}" ry="${26 + i * 30}" fill="none" stroke="#997a76" opacity=".35" stroke-width="3"/>`)}
 ${[166, 333, 499, 781, 947, 1114].map((x, i) => arch(x, [341, 422, 496, 496, 422, 341][i], 1.13)).join("")}`
  );
}
