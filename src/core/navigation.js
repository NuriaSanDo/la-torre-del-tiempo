const paths = [[1], [5], [5, 3], [5, 4], [3], [1, 2, 6, 3], [5, 2]];
export function doorBlock(c, to) {
  if (c.room === 6 && to === 2 && !c.bloom)
    return "La puerta está cerrada. Haz florecer las tres plantas del Invernadero.";
  if (to === 3 && (!c.open || !c.bloom)) {
    if (!c.open && !c.bloom)
      return "El Santuario está cerrado. Dos sellos guardan la puerta, una flor y una rueda.";
    return c.open
      ? "El Santuario está cerrado. Falta despertar las flores del Invernadero."
      : "El Santuario está cerrado. Falta activar las ruedas del Árbol hueco.";
  }
  return null;
}
export function travel(s, to) {
  const c = s.cycle;
  if (to !== 0 && !paths[c.room].includes(to)) return false;
  if ((to === 5 && !c.cut) || doorBlock(c, to) || (to === 4 && !c.song))
    return false;
  c.room = to;
  return true;
}
export const previous = [0, 0, 5, 5, 3, 1, 5];
export function inspection() {
  const stack = [];
  return {
    get current() {
      return stack.at(-1);
    },
    enter(view) {
      stack.push(view);
    },
    back() {
      return stack.pop();
    },
    clear() {
      stack.length = 0;
    },
  };
}
