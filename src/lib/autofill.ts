// Values the site works out itself when the author leaves them blank in the CMS.
import {execFileSync} from 'node:child_process';
import {unified} from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import {visit,EXIT} from 'unist-util-visit';
import {remarkWikiLinks} from './wiki.mjs';

/** The opening of the text as plain words, for lists, search and link previews. */
export function excerpt(markdown = '', limit = 200): string | undefined {
  const parser = unified().use(remarkParse).use(remarkGfm).use(remarkWikiLinks);
  let found = '';
  visit(parser.runSync(parser.parse(markdown)), 'paragraph', (paragraph: any) => {
    let text = '';
    visit(paragraph, ['text','inlineCode','break'], (node: any) => { text += node.value ?? ' '; });
    text = text.replace(/\s+/g,' ').trim();
    if (!text || text.startsWith('$$')) return;
    found = text;
    return EXIT;
  });
  if (found.length <= limit) return found || undefined;
  const cut = found.slice(0,limit);
  const sentence = cut.match(/^.*[.!?…](?=\s)/)?.[0];
  return sentence && sentence.length >= 60 ? sentence : cut.replace(/\s+\S*$/,'') + '…';
}

/** The day an entry last went from draft to published, from Git history. Needs a full clone. */
export function publishedOn(file: string, cwd = process.cwd()): string {
  let day = '';
  try {
    day = execFileSync('git',['log','-1','--format=%cs','-S','draft: false','--',file],{cwd,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
  } catch { /* Not a Git checkout. */ }
  return day || new Date().toISOString().slice(0,10);
}
