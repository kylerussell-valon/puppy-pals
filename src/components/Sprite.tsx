import { useEffect, useState, type ImgHTMLAttributes } from "react";

// Cache of "src|clipTop|clipBottom" -> processed (transparent-bg) data URL.
const cache = new Map<string, Promise<string>>();

async function keyOutWhite(
  src: string,
  clipTop: number,
  clipBottom: number,
  fade: number
): Promise<string> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`failed to load ${src}`));
    img.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return src;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = data.data;
  const w = canvas.width;
  const h = canvas.height;

  // --- Flood-fill background detection ---
  // Walk inward from every edge pixel, marking any "near-white" pixel reachable
  // from outside as background. This way interior highlights (a cream forehead,
  // a white tooth, a soap bubble shine) stay opaque even if they're light, while
  // the surrounding paper-white border is fully erased.
  const isBg = new Uint8Array(w * h);
  const stack: number[] = [];
  const NEAR_WHITE = 235; // min channel value to be considered "background paper"

  function tryEnqueue(x: number, y: number) {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const idx = y * w + x;
    if (isBg[idx]) return;
    const i = idx * 4;
    if (Math.min(px[i], px[i + 1], px[i + 2]) < NEAR_WHITE) return;
    isBg[idx] = 1;
    stack.push(x, y);
  }

  for (let x = 0; x < w; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryEnqueue(0, y);
    tryEnqueue(w - 1, y);
  }

  while (stack.length) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    tryEnqueue(x + 1, y);
    tryEnqueue(x - 1, y);
    tryEnqueue(x, y + 1);
    tryEnqueue(x, y - 1);
  }

  // --- Vertical clip bands (for things like the bandana) ---
  const topCutoff = Math.floor(h * clipTop);
  const bottomCutoff = Math.floor(h * (1 - clipBottom));
  const fadePx = Math.max(1, Math.floor(h * fade));

  for (let y = 0; y < h; y++) {
    let clipMul = 1;
    if (y < topCutoff) {
      clipMul = 0;
    } else if (y < topCutoff + fadePx) {
      clipMul = (y - topCutoff) / fadePx;
    } else if (y > bottomCutoff) {
      clipMul = 0;
    } else if (y > bottomCutoff - fadePx) {
      clipMul = (bottomCutoff - y) / fadePx;
    }

    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const i = idx * 4;
      let alpha = px[i + 3];

      if (isBg[idx]) {
        // Pixel is part of the exterior background — fully transparent, with a
        // soft anti-aliased edge using the channel value so we don't get a hard
        // pixelated cutout on diagonal lines.
        const minChannel = Math.min(px[i], px[i + 1], px[i + 2]);
        if (minChannel >= 250) alpha = 0;
        else {
          // edge pixel — fade based on darkness so the outline crispens
          const t = Math.max(0, (minChannel - NEAR_WHITE) / (250 - NEAR_WHITE));
          alpha = Math.round(alpha * (1 - t));
        }
      }
      // Interior pixels keep their full alpha — even if they're light cream,
      // they're inside the silhouette and meant to be opaque.

      px[i + 3] = Math.round(alpha * clipMul);
    }
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/png");
}

function getKeyed(
  src: string,
  clipTop = 0,
  clipBottom = 0,
  fade = 0.02
): Promise<string> {
  const key = `${src}|${clipTop}|${clipBottom}|${fade}`;
  let p = cache.get(key);
  if (!p) {
    p = keyOutWhite(src, clipTop, clipBottom, fade).catch(() => src);
    cache.set(key, p);
  }
  return p;
}

interface SpriteProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  /** Erase the top fraction of the image (0-1). Useful for cropping bits of an asset. */
  clipTop?: number;
  /** Erase the bottom fraction of the image (0-1). */
  clipBottom?: number;
}

/**
 * <img>-like component that renders a transparent version of a PNG generated
 * with a solid white background. Optional `clipTop` / `clipBottom` zero out
 * pixels in those bands at processing time. Falls back to the raw src while
 * the canvas processing is in flight.
 */
export function Sprite({
  src,
  clipTop = 0,
  clipBottom = 0,
  ...rest
}: SpriteProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    getKeyed(src, clipTop, clipBottom).then((url) => {
      if (alive) setResolvedSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [src, clipTop, clipBottom]);
  return <img {...rest} src={resolvedSrc ?? src} />;
}
