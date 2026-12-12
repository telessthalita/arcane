// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://arcane-q9qb.onrender.com',
  integrations: [react()],
  // Português na raiz (/), inglês em /en/ e espanhol em /es/
  i18n: {
    defaultLocale: 'pt',
    locales: ['pt', 'en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
});
