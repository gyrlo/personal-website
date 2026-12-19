import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';
import { unified as markdownProcessor } from '@astrojs/markdown-remark';
import { remarkWikiLinks } from './src/lib/wiki.mjs';

const settings = JSON.parse(readFileSync(new URL('./src/config/site.json', import.meta.url), 'utf8'));
const demo = process.env.DEMO_MODE === '1';
const site = settings.siteUrl || 'https://example.invalid';
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: demo || !settings.siteUrl ? [] : [sitemap()],
  markdown: { processor: markdownProcessor({ remarkPlugins: [remarkWikiLinks] }) },
});
