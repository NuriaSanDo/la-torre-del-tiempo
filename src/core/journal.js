import dialogue from "../data/dialogues.json" with { type: "json" };
import scenes from "../data/scenes.json" with { type: "json" };

export function recordElio(memory, cycle) {
  const date = cycle ? `Ciclo ${cycle} · ` : "";
  memory.journal.Elio ??= `${date}${scenes[4]}\nElio, el jardinero\n«${dialogue.awake}»`;
}
