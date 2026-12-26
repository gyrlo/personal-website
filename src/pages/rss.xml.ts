import rss from '@astrojs/rss';
import { publishedEntries, urlFor, summaryFor, settings } from '../lib/content';
export async function GET(context: {site?: URL}) {
  const entries = (await publishedEntries()).filter(e => e.collection === 'profane' || e.collection === 'sacred').sort((a,b) => (b.data.published?.getTime() ?? 0) - (a.data.published?.getTime() ?? 0));
  return rss({title:settings.title, description:settings.description, site:context.site ?? 'https://example.invalid', items:entries.map(e=>({title:e.data.title,description:summaryFor(e) ?? '',link:urlFor(e),pubDate:e.data.published}))});
}
