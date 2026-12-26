// Links a Dictionary term to the Wikipedia article of the same name. The reader panel opens these links on the page.
export interface WikipediaLink { url: string; label: string }
interface Term { id: string; data: { title: string; language: string; wikipedia?: string | undefined } }

const articleUrl = (host: string, title: string) => 'https://' + host + '/wiki/' + encodeURIComponent(title.replaceAll(' ','_'));

/** One request per language and 50 terms. If Wikipedia cannot be reached, terms are linked unchecked: it must never block publishing. */
export async function wikipediaLinks(terms: Term[], request: typeof fetch = fetch): Promise<Map<string,WikipediaLink>> {
  const links = new Map<string,WikipediaLink>();
  const byHost = new Map<string,Term[]>();
  for (const term of terms) {
    const {title,language,wikipedia} = term.data;
    if (wikipedia) {
      const url = new URL(wikipedia);
      url.hostname = url.hostname.replace('.m.','.');
      let name = title;
      try { name = decodeURIComponent(url.pathname.slice(6)).replaceAll('_',' '); } catch { /* Malformed escape: keep the term. */ }
      links.set(term.id,{url:url.href,label:name + ' on Wikipedia'});
      continue;
    }
    // A Cyrillic term saved with the default language is still a Bulgarian term.
    const code = language === 'en' && /\p{Script=Cyrillic}/u.test(title) ? 'bg' : language;
    if (!/^[a-z]{2,3}$/.test(code) || /[#<>[\]|{}:]/.test(title)) continue;
    const host = code + '.wikipedia.org';
    byHost.set(host,[...byHost.get(host) ?? [],term]);
  }
  await Promise.all([...byHost].flatMap(([host,group]) => Array.from({length:Math.ceil(group.length/50)},async (_,i) => {
    const batch = group.slice(i*50,i*50+50);
    let query: any;
    try {
      const params = new URLSearchParams({action:'query',prop:'pageprops',ppprop:'disambiguation',redirects:'1',format:'json',formatversion:'2',titles:batch.map(t=>t.data.title).join('|')});
      const response = await request('https://' + host + '/w/api.php?' + params,{signal:AbortSignal.timeout(8000),headers:{'User-Agent':'static-site-build'}});
      if (response.ok) query = (await response.json()).query;
    } catch { /* Fall through to an unchecked link. */ }
    const renamed = new Map<string,string>([...query?.normalized ?? [],...query?.redirects ?? []].map((r: any) => [r.from,r.to]));
    for (const term of batch) {
      let title = term.data.title;
      for (let hops = 0; hops < 5 && renamed.has(title); hops++) title = renamed.get(title)!;
      const page = query?.pages?.find((p: any) => p.title === title);
      if (page?.missing || page?.invalid) continue;
      links.set(term.id,{url:articleUrl(host,title),label:page?.pageprops && 'disambiguation' in page.pageprops ? 'Meanings of ' + title + ' on Wikipedia' : title + ' on Wikipedia'});
    }
  })));
  return links;
}
