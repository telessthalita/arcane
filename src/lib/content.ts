// O loader de arquivo devolve as entradas ordenadas pelo id, não pela ordem do JSON.
// Estes helpers devolvem os dados já na ordem certa (campo "order" ou id numérico).
import { getCollection } from 'astro:content';

export async function getCharacters() {
  return (await getCollection('characters')).map((c) => c.data).sort((a, b) => a.order - b.order);
}

export async function getWorlds() {
  return (await getCollection('worlds')).map((w) => w.data).sort((a, b) => a.order - b.order);
}

export async function getEpisodes() {
  return (await getCollection('episodes')).map((e) => e.data).sort((a, b) => a.id.localeCompare(b.id));
}

export async function getTracks() {
  return (await getCollection('tracks')).map((t) => t.data).sort((a, b) => a.side.localeCompare(b.side));
}
