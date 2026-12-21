export function input(handler) {
  const receive = ({ action, id }) => {
    if (action === "note" && Number.isInteger(id) && id >= 0 && id < 5)
      handler(id);
  };
  document.addEventListener("keydown", (e) => {
    if (!e.repeat && /^[1-5]$/.test(e.key))
      receive({ action: "note", id: Number(e.key) - 1 });
  });
  window.controller?.subscribe(receive);
  return receive;
}
