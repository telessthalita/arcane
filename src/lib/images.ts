// Imagens rasterizadas otimizadas pelo Astro (viram WebP/AVIF em vários tamanhos no build).
// As ilhas React recebem só as URLs prontas, sem carregar o pipeline de imagem no navegador.
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

import jinx from '../assets/chars/jinx.png';
import vi from '../assets/chars/vi.png';
import caitlyn from '../assets/chars/caitlyn.png';
import jayce from '../assets/chars/jayce.png';
import viktor from '../assets/chars/viktor.png';
import silco from '../assets/chars/silco.png';
import ekko from '../assets/chars/ekko.png';

export const portraits: Record<string, ImageMetadata> = {
  jinx,
  vi,
  caitlyn,
  jayce,
  viktor,
  silco,
  ekko,
};

export type ResponsiveImage = { src: string; srcset: string };

/** Gera src + srcset em WebP para larguras dadas. */
export async function responsive(img: ImageMetadata, widths: number[]): Promise<ResponsiveImage> {
  const variants = await Promise.all(
    widths.map((w) => getImage({ src: img, width: w, format: 'webp', quality: 80 })),
  );
  return {
    src: variants[variants.length - 1].src,
    srcset: variants.map((v, i) => `${v.src} ${widths[i]}w`).join(', '),
  };
}

/** URL única (para texturas usadas como background CSS). */
export async function bg(img: ImageMetadata, width: number, format: 'webp' | 'jpeg' = 'webp') {
  const out = await getImage({ src: img, width, format, quality: 72 });
  return out.src;
}
