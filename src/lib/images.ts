import type { ImageMetadata } from 'astro';

const loaders = import.meta.glob<{ default: ImageMetadata }>('/src/assets/screenshots/*.{png,jpg,jpeg,webp,avif}');

export async function loadScreenshot(name: string): Promise<ImageMetadata> {
  const load = loaders[`/src/assets/screenshots/${name}`];
  if (!load) throw new Error(`"${name}" is not in src/assets/screenshots/`);
  return (await load()).default;
}
