const glyphs = {
  pack: '<path d="M8 3q4 2 8 0l-2 5c8 6 8 13-2 13S2 14 10 8Z" fill="currentColor"/><path d="M8 9h8" stroke="#674222"/>',
  book: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>',
  key: '<circle cx="7" cy="7" r="5"/><path d="m11 11 10 10m-3-3 3-3m-6 0 2-2"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  leaf: '<path d="M4 20Q1 7 21 3q-1 17-17 17Zm0 0L15 9"/>',
  music:
    '<path d="M8 17V6l12-3v11M8 10l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="15" rx="3" ry="2"/>',
};
export const glyph = (name) =>
  `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;

function staff(notes) {
  return `<svg class="staff" viewBox="0 0 240 60" aria-hidden="true">
    <path d="M6 17h228M6 24h228M6 31h228M6 38h228M6 45h228M230 17v28" stroke="currentColor" fill="none"/>
    ${notes
      .map(
        (
          n,
          i,
        ) => `<g transform="translate(${32 + i * 43} ${52 - n * 3.5})" fill="currentColor">
      ${n === 0 ? '<path d="M-10 0h20" stroke="currentColor"/>' : ""}
      <ellipse rx="6" ry="4" transform="rotate(-20)"/><path d="M5 0v-29" stroke="currentColor" stroke-width="2"/></g>`,
      )
      .join("")}
  </svg>`;
}

export function openJournal(s, popup, button, songs, melody) {
  const tabs = popup("Diario");
  tabs.className = "book-tabs";
  const page = tabs.previousElementSibling;
  const entries = Object.values(s.memory.journal);
  const notes = Object.values(s.cycle.notes);
  const chapters = [
    ["book", "Diario de viaje", entries],
    ["music", "Melodías", s.memory.songs],
    ["leaf", "Pistas del ciclo", notes],
  ];
  function read(index) {
    const [, title, lines] = chapters[index];
    Array.from(tabs.children).forEach((tab, i) =>
      tab.setAttribute("aria-pressed", i === index),
    );
    page.replaceChildren();
    const heading = document.createElement("strong");
    heading.textContent = title;
    page.append(heading);
    if (!lines.length)
      page.append(
        index === 0
          ? "Aquí quedarán las palabras de quienes rescates."
          : "Todavía no has anotado pistas en este ciclo.",
      );
    for (const line of lines) {
      const entry = document.createElement("span");
      if (index === 1) {
        entry.textContent = "Canción del " + line;
        entry.insertAdjacentHTML("beforeend", staff(songs[line]));
        entry.append(melody(line));
      } else entry.textContent = line;
      page.append(entry);
    }
    page.scrollTop = 0;
  }
  chapters.forEach(([symbol, title], i) => {
    const tab = button(tabs, title, () => read(i));
    tab.title = title;
    tab.setAttribute("aria-label", title);
    tab.innerHTML = glyph(symbol);
  });
  read(entries.length ? 0 : notes.length ? 2 : 1);
}
