import { publishedEntries, previewFor } from '../lib/content';
export async function GET() {
  return new Response(JSON.stringify((await publishedEntries()).map(previewFor)), {headers:{'Content-Type':'application/json; charset=utf-8'}});
}
