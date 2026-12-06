import type { ImageMetadata } from 'astro';

// Images sources : src/assets/** (affiches dans films/, photos dans photos/).
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true });

/** Image de src/assets/<path> (ex. "photos/2024/plage.jpg"), ou undefined. */
export function media(path: string): ImageMetadata | undefined {
  return files[`/src/assets/${path}`]?.default;
}

/** Première image trouvée pour un nom sans extension (ex. "films/sing-2"). */
export function mediaAny(base: string): ImageMetadata | undefined {
  for (const ext of ['jpg', 'jpeg', 'webp', 'png', 'JPG', 'PNG']) {
    const hit = media(`${base}.${ext}`);
    if (hit) return hit;
  }
  return undefined;
}
