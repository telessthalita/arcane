// Coleções de conteúdo: os textos do site moram em JSON e são validados com zod no build.
// Campos traduzidos usam { pt, en, es }: se faltar um idioma, o build quebra com uma mensagem clara.
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const l10n = z.object({ pt: z.string(), en: z.string(), es: z.string() });
const l10nList = z.object({ pt: z.array(z.string()), en: z.array(z.string()), es: z.array(z.string()) });

const characters = defineCollection({
  loader: file('src/content/characters.json'),
  schema: z.object({
    id: z.enum(['jinx', 'vi', 'caitlyn', 'jayce', 'viktor', 'silco', 'ekko']),
    order: z.number().int(),
    name: z.string(),
    city: l10n,
    role: l10n,
    bio: l10n,
    tagline: l10n.optional(),
    traits: l10nList.optional(),
    inCast: z.boolean(),
    champion: z.boolean(),
  }),
});

const episodes = defineCollection({
  loader: file('src/content/episodes.json'),
  schema: z.object({
    id: z.string().regex(/^\d{2}$/),
    act: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    title: z.string(), // título original em inglês, não traduz
    summary: l10n,
  }),
});

const worlds = defineCollection({
  loader: file('src/content/worlds.json'),
  schema: z.object({
    id: z.enum(['piltover', 'zaun', 'noxus']),
    order: z.number().int(),
    name: z.string(),
    eyebrow: l10n,
    description: l10n,
    traits: l10nList,
    color: z.enum(['amber', 'violet', 'red']),
  }),
});

// Faixas do toca-discos. spotifyUri no formato "spotify:track:ID".
// Vazio = lado ainda sem música (o disco gira só no visual).
const tracks = defineCollection({
  loader: file('src/content/tracks.json'),
  schema: z.object({
    id: z.string(),
    side: z.enum(['A', 'B']),
    title: z.string(),
    artist: z.string(),
    album: z.string(),
    spotifyUri: z
      .string()
      .regex(/^(spotify:track:[A-Za-z0-9]{22})?$/, 'Use o formato spotify:track:ID'),
  }),
});

export const collections = { characters, episodes, worlds, tracks };
