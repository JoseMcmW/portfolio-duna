import { defineConfig } from 'astro/config';

export default defineConfig({
  // the public address: link previews need absolute URLs
  site: 'https://portfolio-duna.vercel.app',
  i18n: { defaultLocale: 'es', locales: ['es', 'en'] },
  devToolbar: { enabled: false },
});
