import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { toSlug } from './lib/slug.mjs';
import { publishedOn } from './lib/autofill';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const day = z.coerce.date();
const optionalDay = z.preprocess(value => value === '' || value === null ? undefined : value, day.optional());
const blank = (value: unknown) => value === '' || value === null ? undefined : value;
const optionalText = z.preprocess(blank, z.string().trim().optional());
const url = z.url({protocol:/^https?$/});
const wikipedia = z.string().regex(/^https:\/\/[a-z-]+(?:\.m)?\.wikipedia\.org\/wiki\/[^\s?]+$/);
const media = z.string().regex(/^\/media\/[^?#]+$/);
const reference = z.object({title: z.string().min(1), url, note: optionalText});
const shared = z.object({
  title: z.string().trim().min(1),
  slug: z.preprocess(blank, slug.optional()),
  description: optionalText,
  draft: z.boolean().default(true),
  demo: z.boolean().default(false),
  published: optionalDay,
  updated: optionalDay,
  language: z.string().default('en'),
  tags: z.array(z.string()).default([]),
  cover: z.preprocess(blank, media.optional()),
  coverAlt: optionalText,
  references: z.array(reference).default([]),
  related: z.array(z.string().transform(toSlug).pipe(slug)).default([]),
});
function check<T extends typeof shared>(schema: T) {
  return schema.superRefine((entry, ctx) => {
    if (!entry.draft && !entry.published) ctx.addIssue({code:'custom',path:['published'],message:'Published date is required to publish'});
  });
}
const load = (name: string) => {
  const demo = process.env.DEMO_MODE === '1';
  const base = (demo ? './src/demo-content/' : './src/content/') + name;
  const loader = glob({pattern:'**/*.md',base,generateId:({entry,data})=>typeof data.slug==='string'&&data.slug?data.slug:toSlug(entry.replace(/\.md$/,''))});
  const emptyProductionWarning = `No files found matching "**/*.md" in directory "src/content/${name}"`;
  return {
    ...loader,
    load: (context: Parameters<typeof loader.load>[0]) => loader.load({
      ...context,
      parseData: props => {
        const data = props.data as Record<string, unknown>;
        const undated = data.draft === false && blank(data.published) === undefined && props.filePath;
        return context.parseData(undated ? {...props, data: {...props.data, published: publishedOn(props.filePath!)}} : props);
      },
      logger: new Proxy(context.logger, {
        get(target, property, receiver) {
          if (property === 'warn' && !demo) {
            return (message: string) => {
              if (message === emptyProductionWarning) return;
              return target.warn(message);
            };
          }
          const value = Reflect.get(target, property, receiver);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      }),
    }),
  };
};
export const collections = {
  profane: defineCollection({loader:load('profane'),schema:check(shared.extend({eventDate:optionalDay}))}),
  sacred: defineCollection({loader:load('sacred'),schema:check(shared)}),
  dictionary: defineCollection({loader:load('dictionary'),schema:check(shared.extend({
    definition:optionalText, aliases:z.array(z.string()).default([]), wikipedia:z.preprocess(blank,wikipedia.optional()),
  }))}),
  projects: defineCollection({loader:load('projects'),schema:check(shared.extend({
    status:z.preprocess(blank,z.enum(['planned','active','maintained','completed','archived']).optional()),
    period:optionalText, repository:z.preprocess(blank,url.optional()), liveUrl:z.preprocess(blank,url.optional()),
  }))}),
};
