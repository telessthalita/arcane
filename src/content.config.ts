// Coleções de conteúdo: os textos do site moram em JSON e são validados com zod no build.
// Se um campo faltar ou vier no formato errado, o build quebra com uma mensagem clara.
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const characters = defineCollection({
  loader: file('src/content/characters.json'),
  schema: z.object({
    id: z.enum(['jinx', 'vi', 'caitlyn', 'jayce', 'viktor', 'silco', 'ekko']),
    order: z.number().int(),
    name: z.string(),
    city: z.string(),
    role: z.string(),
    bio: z.string(),
    act: z.string(),
    tagline: z.string().optional(),
    traits: z.array(z.string()).optional(),
    inCast: z.boolean(),
    champion: z.boolean(),
  }),
});

const episodes = defineCollection({
  loader: file('src/content/episodes.json'),
  schema: z.object({
    id: z.string().regex(/^\d{2}$/),
    act: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    title: z.string(),
    summary: z.string(),
  }),
});

const worlds = defineCollection({
  loader: file('src/content/worlds.json'),
  schema: z.object({
    id: z.enum(['piltover', 'zaun', 'noxus']),
    order: z.number().int(),
    name: z.string(),
    eyebrow: z.string(),
    description: z.string(),
    traits: z.array(z.string()),
    color: z.enum(['amber', 'violet', 'red']),
  }),
});

// Faixas do toca-discos. spotifyUri no formato "spotify:track:ID".
// Vazio = lado ainda sem música (o botão fica desativado).
const tracks = defineCollection({
  loader: file('src/content/tracks.json'),
  schema: z.object({
    id: z.string(),
    side: z.enum(['A', 'B']),
    title: z.string(),
    artist: z.string(),
    spotifyUri: z
      .string()
      .regex(/^(spotify:track:[A-Za-z0-9]{22})?$/, 'Use o formato spotify:track:ID'),
  }),
});

export const collections = { characters, episodes, worlds, tracks };
