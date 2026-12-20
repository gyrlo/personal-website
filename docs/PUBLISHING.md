# Publishing guide — owner

## Connect the editor

Sign in to [Pages CMS](https://app.pagescms.org/) with the GitHub account that has write access to `nydiokar/personal-website`. If asked to install the GitHub App, select **Only select repositories** and grant access to this repository. Open `personal-website` and select `main`. The repository already contains `.pages.yml`. Use the existing project and its four collections. Once Cloudflare is connected, saving to `main` starts a build. [Pages CMS quick start](https://pagescms.org/docs/quick-start/)

## Write and publish

1. Visit https://app.pagescms.org/ and choose the archive repository. Choose main as the normal editing branch. The left menu contains Profane, Sacred, Dictionary, Projects.
2. Select the collection. Create a new item, write the title and concise description. In Dictionary, add your own short definition; in Projects, optionally add status and external links.
3. Write in the visual editor. Use Source mode when you need exact Markdown. Choose language `en` or `bg` for the text. If the editor requests a filename, use a unique ASCII kebab-case name such as `my-first-note.md`. This name is the permalink; renaming it changes the permalink.
4. Keep **Draft** on, then save. This makes a durable draft in your private repository (not only browser memory). A build may occur, but the post and uploaded unpublished image remain excluded from public output.
5. To publish, set the publication date and switch Draft off, then save. Pages CMS commits to main. Cloudflare rebuilds the site automatically. After a successful deployment, visit the entry's URL or home/section index.
6. On an existing item, edit and save to update. Set an updated date if useful. Toggle Draft back on and save to unpublish; wait for the deployment. Historical copies or external search caches are not automatically erased. If truly sensitive content was ever committed, follow specialist Git history/incident procedures; unpublishing is not deletion.

No terminal, deployment click, manual Git operation or mandatory PR is necessary for routine entries.

## Add content directly in GitHub

Open the relevant folder under [`src/content`](https://github.com/nydiokar/personal-website/tree/main/src/content) and choose **Add file → Create new file**. Use `profane` for journal entries, `sacred` for essays and ideas, `dictionary` for your definitions, and `projects` for work you have done. Name the file with a stable ASCII slug such as `first-note.md` and commit to `main`. A draft Profane entry starts like this.

```md
---
title: My first note
description: One sentence about the note.
draft: true
language: en
---

Write your note here.
```

When ready to publish, set `draft: false` and add a `published` date in `YYYY-MM-DD` format in the frontmatter. `dictionary` entries also require a `definition` field. Place images in `content-media/` and reference them with `/media/filename.ext` in Markdown. Keep real writing in `src/content/`. The sample entries in `src/demo-content/` belong to the local demo.

## Rename the site

Edit `title` in [`src/config/site.json`](https://github.com/nydiokar/personal-website/blob/main/src/config/site.json) and commit to `main`. This changes the displayed name and page metadata. Leave `siteUrl` and the Worker name in `wrangler.json` as they are to keep your public URL. To update the branded social card and favicon too, run a local preview, then run `node scripts/make-media.mjs` in a second terminal and commit the regenerated files in `public/`.

## Link concepts and references

Create a term first. Its permalink is /dictionary/term-slug/. For example:

```md
A question changes our [attention](/dictionary/attention/).
```

In the visual editor, highlight the word and enter that internal path in the link dialog. In Source mode, the optional syntax `[[attention|attention]]` is supported by the website; use regular Markdown links by default until the installer verifies that the rich-text editor preserves wiki syntax. Aliases help reading/search, not automatic resolution of arbitrary typed words. Use the exact stable term slug.

A term automatically gets backlinks from published references. Related terms accept a list of existing Dictionary slugs. A broken explicit published reference fails the build instead of silently publishing a broken link; publish the referenced entry first or remove the link.

For a Wikipedia reference:

```md
[Cybernetics](https://en.wikipedia.org/wiki/Cybernetics)
```

The reader can deliberately open it in a scrollable panel, read an attributed extract, and optionally expand available text. Other external links remain normal links. A Sources entry with a note provides context before the reader leaves the site. No generic external iframe or request is made just for reading.

## Images and sharing

Upload JPG/PNG/WebP/AVIF/GIF in the editor. Add descriptive alt text. CMS stores images in content-media and inserts /media/... links. The build exports only referenced published images. Use safe filenames; avoid overly large photos. A cover requires alt text.

Open a published item and use Share to invoke a supported native share sheet or copy its permalink. Sharing previews use the entry title, description, canonical URL and cover or site card. RSS is at /rss.xml.

## When something fails

- In Cloudflare, open **Workers & Pages → mind-dump → Deployments**. A failed build retains the previous successful release. Open the failed deployment's build log to see what happened.
- Confirm required fields, publication date, stable filename, referenced terms, and valid image paths.
- If direct edits are not saved, check Pages CMS authorization/repository and branch access.
- If publication still fails, give the failure log and entry filename to the maintenance agent. Do not paste credentials.

The repository is your content backup. Keep the GitHub repository private and retain account recovery access.
