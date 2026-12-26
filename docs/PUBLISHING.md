# Publishing guide — owner

## Connect the editor

Sign in to [Pages CMS](https://app.pagescms.org/) with the GitHub account that has write access to `gyrlo/personal-website`. If asked to install the GitHub App, select **Only select repositories** and grant access to this repository. Open `personal-website` and select `main`. The repository already contains `.pages.yml`. Use the existing project and its four collections. Saving to the production branch starts a Vercel build. [Pages CMS quick start](https://pagescms.org/docs/quick-start/)

## Write and publish

1. Open https://app.pagescms.org/, choose this repository and `main`. Pick Profane, Sacred, Dictionary or Projects.
2. Press the **New** button at the top right. Fill in the title and the text; for a Dictionary term, the term and your definition. Everything else is optional or already filled in.
3. Leave **Unpublished draft** on and press **Create entry** to save it without publishing. Neither the text nor its images reach the site, but anyone who can open the GitHub repository can read them, so drafts are private only while the repository is private.
4. To publish, turn **Unpublished draft** off and save. The site updates in a minute or two.
5. To change a published entry, edit and save. To unpublish it, turn **Unpublished draft** back on and save.

What you leave empty is filled in for you:

- **Description:** lists, search and link previews use the start of your text, or your definition for a Dictionary term.
- **Dates:** all are filled in with the day you create the entry. To backdate an entry, change the publication date; that is enough. When you publish an older draft, check that date. If you clear it, the site uses the day you published. An event date is shown only if it is earlier than the publication date, and a revision date only if it is later.
- **Official definition:** a published Dictionary term links to the Wikipedia article of the same name, below your own definition. It opens in the reading panel. If the word has several meanings, the link shows the list of them; paste the address of the right article into **Wikipedia article** to choose one. If there is no such article, no link is shown.

The web address is made from the title the first time you save, and editing the title later does not change it. Cyrillic titles get a Latin address: "Първа бележка" becomes `/profane/parva-belezhka/`. If the name is taken, a number is added. To change the address of an entry that is still a draft, choose **Duplicate** from its menu, correct the title, create it, and delete the old one.

The **Draft** badge at the top of the editor is something else: unsaved edits kept in this browser only. They do not follow you to another device until you save.

If someone else saved the same entry while you were editing, the CMS shows both versions and asks which to keep.

## Add content directly in GitHub

Open the relevant folder under [`src/content`](https://github.com/gyrlo/personal-website/tree/main/src/content) and choose **Add file → Create new file**. Use `profane` for journal entries, `sacred` for essays and ideas, `dictionary` for your definitions, and `projects` for work you have done. Name the file with a stable ASCII slug such as `first-note.md` and commit to `main`. A draft Profane entry starts like this.

```md
---
title: My first note
description: One sentence about the note.
draft: true
language: en
---

Write your note here.
```

When ready to publish, set `draft: false`. You can add a `published` date in `YYYY-MM-DD` format in the frontmatter; without one, the day you publish is used. For a Dictionary term, write `definition:` instead of `description:`. Place images in `content-media/` and reference them with `/media/filename.ext` in Markdown. Keep real writing in `src/content/`. The sample entries in `src/demo-content/` belong to the local demo.

## Rename the site

Edit `title` in [`src/config/site.json`](https://github.com/gyrlo/personal-website/blob/main/src/config/site.json) and commit to `main`. This changes the displayed name and page metadata. Leave `siteUrl` as the Vercel production URL to keep canonical links correct. To update the branded social card and favicon too, run a local preview, then run `node scripts/make-media.mjs` in a second terminal and commit the regenerated files in `public/`.

## Link concepts and references

Create a term first. Its permalink is /dictionary/term-slug/. For example:

```md
A question changes our [attention](/dictionary/attention/).
```

In the visual editor, highlight the word and enter that internal path in the link dialog. The shorter form `[[attention|attention]]` also works, and the visual editor keeps it intact. Aliases help reading/search, not automatic resolution of arbitrary typed words. Use the exact stable term slug.

A term automatically gets backlinks from published references. Pick related terms from the list in the form; one that is still a draft appears on the site once you publish it. A link inside the text to an unpublished entry fails the build instead of publishing a dead link; publish that entry first or remove the link.

For a Wikipedia reference:

```md
[Cybernetics](https://en.wikipedia.org/wiki/Cybernetics)
```

The reader can deliberately open it in a scrollable panel, read an attributed extract, and optionally expand available text. Other external links remain normal links. A Sources entry with a note provides context before the reader leaves the site. No generic external iframe or request is made just for reading.

## Images and sharing

Upload JPG, PNG, WebP, AVIF, GIF or SVG from the text editor or the cover field; other types, such as iPhone HEIC, are refused. Files are renamed safely for you. Images are not resized, so avoid very large photos. Only images used by a published entry become public. The cover description is optional; it is read aloud to visitors who cannot see the image. Social networks do not show SVG covers, so those entries share the site card instead.

Open a published item and use Share to invoke a supported native share sheet or copy its permalink. Sharing previews use the entry title, description, canonical URL and cover or site card. RSS is at /rss.xml.

## What the visual editor does not keep

Tables, code blocks, links, footnotes, `[[term]]` links and `$$` formulas survive visual editing. These do not, so avoid them or edit the entry only in **Source** mode:

- Task lists (`- [ ]`) lose their boxes.
- Single-dollar formulas (`$x_i$`) gain backslashes.
- A `|` inside code in a table cell splits the cell.
- Inline HTML such as `<kbd>` is reduced to its text.

The site does not typeset formulas yet; they appear as written.

## When something fails

A failed update never takes the site down: the last good version stays online. GitHub normally emails you when an update fails.

- Press **Republish site** in the CMS sidebar to retry; its result appears under **Actions**.
- The usual cause is a link inside the text to an entry that is still a draft. Drafts themselves cannot cause this.
- For details, open the failed **Deploy to Vercel** run on the repository's [Actions page](https://github.com/gyrlo/personal-website/actions). Its log names the entry or image.
- To recover a deleted or overwritten entry, open the repository's [commit history](https://github.com/gyrlo/personal-website/commits/main), find the change and copy the earlier text back.
- If publication still fails, give the log and the entry title to the maintenance agent. Do not paste credentials.

The repository is your content backup. Keep the GitHub repository private and retain account recovery access.
