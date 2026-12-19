import { settings, demoMode } from '../lib/content';
export function GET() {
  return new Response(demoMode || !settings.siteUrl?'User-agent: *\nDisallow: /\n':'User-agent: *\nAllow: /\nSitemap: '+settings.siteUrl.replace(/\/$/,'')+'/sitemap-index.xml\n', {headers:{'Content-Type':'text/plain'}});
}
