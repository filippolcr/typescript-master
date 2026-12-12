// @ts-check
import { defineConfig } from 'astro/config';

// When deploying to GitHub Pages under https://<user>.github.io/typescript-master,
// the workflow sets BASE_PATH=/typescript-master. Locally it stays "/".
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://filippolcr.github.io',
  base: process.env.BASE_PATH ?? '/',
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: false,
    },
  },
});
