// Lê as coleções já na ordem certa e já no idioma pedido.
// (O loader de arquivo ordena pelo id, então ordenamos de novo pelo campo "order".)
import { getCollection } from 'astro:content';
import type { Lang } from '../i18n/ui';

export async function getCharacters(lang: Lang) {
  return (await getCollection('characters'))
    .map((c) => c.data)
    .sort((a, b) => a.order - b.order)
    .map((c) => ({
      id: c.id,
      order: c.order,
      name: c.name,
      city: c.city[lang],
      role: c.role[lang],
      bio: c.bio[lang],
      tagline: c.tagline?.[lang] ?? '',
      traits: c.traits?.[lang] ?? [],
      inCast: c.inCast,
      champion: c.champion,
    }));
}

export async function getWorlds(lang: Lang) {
  return (await getCollection('worlds'))
    .map((w) => w.data)
    .sort((a, b) => a.order - b.order)
    .map((w) => ({
      id: w.id,
      name: w.name,
      color: w.color,
      eyebrow: w.eyebrow[lang],
      description: w.description[lang],
      traits: w.traits[lang],
    }));
}

export async function getEpisodes(lang: Lang) {
  return (await getCollection('episodes'))
    .map((e) => e.data)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((e) => ({ id: e.id, act: e.act, title: e.title, summary: e.summary[lang] }));
}

export async function getTracks() {
  return (await getCollection('tracks')).map((t) => t.data).sort((a, b) => a.side.localeCompare(b.side));
}
