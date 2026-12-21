import { display, duration, left } from "../core/clock.js";

export const skyClock = `<strong class="sky-clock">
  <svg viewBox="0 0 180 64" aria-hidden="true">
    <defs>
      <linearGradient id="sky-arc">
        <stop stop-color="#ff9957"/>
        <stop offset=".5" stop-color="#fff3bc"/>
        <stop offset="1" stop-color="#a8ceff"/>
      </linearGradient>
    </defs>
    <path d="M5 51 Q15 59 20 48 A70 32 0 0 1 160 48 Q165 59 175 51"
      stroke="url(#sky-arc)" stroke-width="2.5" fill="none"/>
    <path d="M29 33l6 5 M53 25l4 6 M90 16v9 M127 25l-4 6 M151 33l-6 5"
      stroke="#ffe0a2" stroke-width="2"/>
    <g class="orb">
      <g class="sun">
        <path fill="currentColor" d="M0 -16L4 -8 11 -11 8 -4 16 0 8 4 11 11 4 8 0 16 -4 8 -11 11 -8 4 -16 0 -8 -4 -11 -11 -4 -8Z"/>
        <circle r="8" fill="#fff3ae" stroke="#dc783d" stroke-width="1.5"/>
      </g>
      <g class="moon" fill="#e1efff">
        <path d="M4 -13A13 13 0 1 0 12 6A12 12 0 0 1 4 -13Z"/>
        <path d="M9 -11l1.5 4.5L15 -5l-4.5 1.5L9 1 7.5 -3.5 3 -5l4.5 -1.5Z"/>
      </g>
    </g>
  </svg>
  <time></time>
</strong>`;

export function updateSkyClock(root, cycle, fast) {
  const progress = Math.max(0, 1 - left(cycle) / duration(fast));
  const angle = Math.PI * progress;
  const night = Math.min(1, Math.max(0, (progress - 0.62) / 0.14));
  const clock = root.querySelector(".sky-clock");
  clock.querySelector("time").textContent = display(cycle);
  clock.querySelector(".orb").style.transform =
    `translate(${90 - 70 * Math.cos(angle)}px, ${48 - 32 * Math.sin(angle)}px)`;
  const sun = clock.querySelector(".sun");
  sun.style.color = `hsl(${21 + 28 * Math.sin(angle)} 100% 62%)`;
  sun.style.opacity = 1 - night;
  clock.querySelector(".moon").style.opacity = night;
}
