import { showLoading } from "./LoadingScreen.jsx";
import corner from "./corner.svg";
import notice from "./aviso.webp";

// Las URL locales se reutilizan incluso si el servidor exige revalidación.
const ready = new Map();
const pending = new Map();
async function download(url) {
  const controller = new AbortController();
  const image = new Image();
  let local = url;
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    if (location.protocol !== "file:" && !url.startsWith("data:")) {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(String(response.status));
      local = URL.createObjectURL(await response.blob());
    }
    await new Promise((resolve, reject) => {
      controller.signal.onabort = () =>
        reject(new Error("Tiempo de espera agotado"));
      image.onerror = reject;
      image.onload = () => {
        if (image.decode) image.decode().then(resolve, reject);
        else resolve();
      };
      image.src = local;
    });
    ready.set(url, image);
  } catch (error) {
    if (local !== url) URL.revokeObjectURL(local);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
function preload(url) {
  if (!pending.has(url))
    pending.set(
      url,
      download(url).finally(() => pending.delete(url)),
    );
  return pending.get(url);
}

const reference = /<image\b[^>]*?\bhref="([^"]+)"/g;
export function cachedImages(svg) {
  return svg.replace(reference, (tag, url) =>
    tag.replace(url, () => ready.get(url)?.src ?? url),
  );
}

export function prepareScene(svg) {
  const urls = new Set([corner, notice]);
  for (const match of svg.matchAll(reference)) urls.add(match[1]);
  const missing = () => [...urls].filter((url) => !ready.has(url));
  if (!missing().length) return;
  return (async () => {
    const report = (retry) =>
      showLoading({
        done: urls.size - missing().length,
        total: urls.size,
        retry,
      });
    while (missing().length) {
      report();
      await Promise.allSettled(
        missing().map((url) => preload(url).then(() => report())),
      );
      if (missing().length)
        await new Promise((resolve) => report(() => resolve()));
    }
    document.documentElement.style.setProperty(
      "--corner-image",
      `url("${ready.get(corner).src}")`,
    );
    document.documentElement.style.setProperty(
      "--notice-image",
      `url("${ready.get(notice).src}")`,
    );
    // Permite que el navegador pinte el 100 % antes de montar la escena.
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    showLoading(null);
  })();
}
