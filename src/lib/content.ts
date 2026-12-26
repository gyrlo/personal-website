import { getCollection, type CollectionEntry } from 'astro:content';
import { globSync } from 'node:fs';
import { resolve } from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import { remarkWikiLinks } from './wiki.mjs';
import { excerpt } from './autofill';
import site from '../config/site.json';

export const sections = ['profane','sacred','dictionary','projects'] as const;
export type Section = typeof sections[number];
export type Entry = CollectionEntry<Section>;
export const demoMode = process.env.DEMO_MODE === '1';
export const settings = site;
export const sectionInfo = {
  profane:{title:'Profane',description:'What happened. Notes from the everyday.',singular:'Journal entry'},
  sacred:{title:'Sacred',description:'Ideas, concepts and works worth sustained attention.',singular:'Essay'},
  dictionary:{title:'Dictionary',description:'An evolving vocabulary of foundational concepts.',singular:'Definition'},
  projects:{title:'Projects',description:'Independent work, experiments and things built.',singular:'Project'},
};
export const urlFor = (entry: Entry) => '/' + entry.collection + '/' + entry.id + '/';
export const formatDate = (date: Date | undefined) => date ? new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(date) : '';
// The CMS fills every date with the day an entry is created, so an event only counts when it came before
// publication and a revision only when it came after. Changing the publication date alone is then enough.
export const entryDate = (e: Entry) => {
  const {published} = e.data;
  const event = e.collection === 'profane' ? e.data.eventDate : undefined;
  return event && (!published || event < published) ? event : published;
};
export const revisedDate = (e: Entry) => e.collection !== 'profane' && e.data.updated && e.data.published && e.data.updated > e.data.published ? e.data.updated : undefined;
/** A short summary for lists, search and link previews; taken from the text when the author wrote none. */
export const summaryFor = (e: Entry) => e.data.description ?? (e.collection === 'dictionary' ? e.data.definition : undefined) ?? excerpt(e.body);
export const definitionFor = (e: Entry) => (e.collection === 'dictionary' ? e.data.definition : undefined) ?? summaryFor(e);
const publicEntry = (e: Entry) => !e.data.draft && (!e.data.demo || demoMode);
export async function publishedEntries(): Promise<Entry[]> {
  const collectionRoot = resolve('src', demoMode ? 'demo-content' : 'content');
  const populatedSections = sections.filter(section => globSync('**/*.md', {cwd:resolve(collectionRoot, section)}).length > 0);
  const entries = (await Promise.all(populatedSections.map(async (section) => await getCollection(section)))).flat() as Entry[];
  const result = entries.filter(publicEntry);
  const known = new Set<string>();
  const unpublished = new Set(entries.filter(e => !publicEntry(e)).map(urlFor));
  for (const entry of result) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)) throw new Error('Invalid entry slug: ' + entry.id);
    const path = urlFor(entry);
    if (known.has(path)) throw new Error('Duplicate route: ' + path);
    known.add(path);
  }
  for (const entry of result) {
    const written = bodyLinks(entry);
    for (const target of linkedEntries(entry)) {
      // A related term that is still a draft appears once it is published; a link in the text would be a dead link.
      if (!known.has(target) && !(unpublished.has(target) && !written.has(target))) throw new Error('Broken published reference in ' + urlFor(entry) + ': ' + target);
    }
  }
  return result;
}
export function normalizedEntryPath(href: string) {
  const path = href.split(/[?#]/)[0]?.replace(/\/+$/, '') + '/';
  return /^\/(profane|sacred|dictionary|projects)\/[a-z0-9-]+\/$/.test(path) ? path : null;
}
function bodyLinks(entry: Entry): Set<string> {
  const refs = new Set<string>();
  const tree = unified().use(remarkParse).use(remarkGfm).use(remarkWikiLinks).runSync(unified().use(remarkParse).use(remarkGfm).parse(entry.body ?? ''));
  visit(tree, ['link','definition'], (node: any) => {
    if (typeof node.url !== 'string') return;
    const target = normalizedEntryPath(node.url);
    if (target) refs.add(target);
    else if (/^\/(profane|sacred|dictionary|projects)\//.test(node.url) && node.url.split(/[?#]/)[0] !== '/' + node.url.split('/')[1] + '/') {
      throw new Error('Invalid internal entry path in '+urlFor(entry)+': '+node.url);
    }
  });
  return refs;
}
export function linkedEntries(entry: Entry): Set<string> {
  return bodyLinks(entry).union(new Set(entry.data.related.map(slug => '/dictionary/'+slug+'/')));
}
export function sortEntries(entries: Entry[], section: Section): Entry[] {
  return entries.filter(e => e.collection === section).sort((a,b) => section === 'dictionary'
    ? a.data.title.localeCompare(b.data.title, 'en', {sensitivity:'base'})
    : (entryDate(b)?.getTime() ?? 0) - (entryDate(a)?.getTime() ?? 0) || a.data.title.localeCompare(b.data.title));
}
export function previewFor(e: Entry) {
  return {
    path: urlFor(e), title:e.data.title, section:e.collection,
    description:definitionFor(e) ?? '',
    aliases:e.collection === 'dictionary' ? e.data.aliases : [],
  };
}

export function entryMedia(entry: Entry): Set<string> {
  const paths = new Set<string>();
  if (entry.data.cover) paths.add(entry.data.cover);
  const tree = unified().use(remarkParse).use(remarkGfm).parse(entry.body ?? '');
  visit(tree, ['image','definition'], (node: any) => {
    if(typeof node.url === 'string' && node.url.startsWith('/media/')) paths.add(node.url);
  });
  visit(tree, 'html', (node: any) => {
    for (const match of node.value.matchAll(/<img\b[^>]*?\ssrc\s*=\s*["']?(\/media\/[^"'\s>]+)/gi)) paths.add(match[1]);
  });
  return paths;
}
