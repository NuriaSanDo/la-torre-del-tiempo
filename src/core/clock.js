export const duration = (fast) => (fast ? 60000 : 1800000);
export const left = (c, now = Date.now()) =>
  Math.max(0, c.remaining - (c.start == null ? 0 : Math.max(0, now - c.start)));
export function pause(c) {
  c.remaining = left(c);
  c.start = null;
}
export function display(c) {
  const n = Math.ceil(left(c) / 1000);
  return [Math.floor(n / 60), n % 60]
    .map((i) => String(i).padStart(2, "0"))
    .join(":");
}
