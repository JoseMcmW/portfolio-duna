import { defineConfig } from 'astro/config';

export default defineConfig({
  i18n: { defaultLocale: 'es', locales: ['es', 'en'] },
  devToolbar: { enabled: false },
});
