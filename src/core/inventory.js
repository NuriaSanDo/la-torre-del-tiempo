import items from "../data/items.json" with { type: "json" };
export const inventory = (s) => [...s.memory.items, ...s.cycle.items];
export function give(s, id) {
  const item = items[id];
  if (!inventory(s).some((i) => i.id === id))
    (item.permanent ? s.memory : s.cycle).items.push({ ...item });
}
export function use(s, id, target) {
  const item = inventory(s).find((i) => i.id === id);
  if (!item || item.target !== target || item.used) return false;
  item.used = true;
  if (["puzle", "consumible"].includes(item.type))
    s.cycle.items = s.cycle.items.filter((i) => i !== item);
  return true;
}
