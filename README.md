# DoIt — From AI Answers to Actionable Lessons

DoIt is a 100% local, offline-first web app that turns AI chat answers (or any
structured how-to content) into browsable, interactive "lessons" — with steps,
checklists, tables, code blocks, and more. No backend, no build step, no
internet connection required.

## Folder structure

```
AILearn/
├─ index.html          Main app shell (open this in a browser)
├─ css/style.css        All styling (dark/light themes)
├─ js/
│  ├─ schema.js         Lesson JSON schema + validation + example template
│  ├─ demo-lesson.js    The full-featured demo lesson (JS object)
│  ├─ storage.js        Reads/writes the lessons folder (File System Access
│  │                     API) with a localStorage fallback
│  ├─ renderer.js        Turns lesson JSON into rendered HTML
│  └─ app.js             UI wiring (library, search, modals, theme, etc.)
├─ vendor/               Vendored, offline copies of Bootstrap, Font Awesome,
│                         marked.js and DOMPurify (no CDN calls at runtime)
└─ lessons/               Your lesson .json files live here
   ├─ demo-ai-prompting-mastery.json   Full showcase demo (all section types)
   ├─ python-virtualenv-setup.json     A second real-world example
   ├─ cursor-help.json                 Cursor product help (Agent, Cloud, CLI, Bugbot)
   └─ _TEMPLATE.json                    Reference template (hidden from the
                                         library because its name starts with "_")
```

## Running it

Because the app uses the browser's **File System Access API** to read/write
real files in the `lessons/` folder, it works best served over `http://`
rather than opened directly as `file://`. From the `AILearn` folder run:

```bash
python -m http.server 8000
```

then open `http://localhost:8000/index.html` in **Chrome or Edge** (the File
System Access API is not supported in Firefox/Safari; the app automatically
falls back to browser local storage + manual file download there).

You can also just double-click `index.html` — Import and "New Lesson" (paste
JSON) both work fine on `file://`; only "Connect Folder" benefits from being
served over HTTP.

## Using the app

- **Connect Folder** — pick your local `lessons` folder once; DoIt remembers
  it (via IndexedDB) so it reconnects automatically next time you open the app.
- **New Lesson** — paste a lesson JSON (e.g. copied straight out of an AI
  chat answer) into the modal, validate it, and save it as a new file in your
  lessons folder.
- **Import** — pick one or more existing `.json` lesson files from anywhere
  on disk to copy them into your lessons folder.
- **Library (sidebar)** — search and filter lessons by tag or free text.
- **Load Demo** — instantly adds the full-featured demo lesson so you can see
  every supported section type in action.
- **View JSON schema** — opens an in-app reference for every lesson field and
  section type, plus a copyable example.
- **Theme toggle** — switch between dark and light mode (remembered).

## Lesson JSON schema (summary)

Root fields: `id, title, subtitle, description, tags[], icon, author,
estimatedTime, difficulty, sections[]`.

Supported `sections[].type` values: `heading, text, callout, steps, list,
cards, columns, table, code, checklist, quote, accordion, tabs, image,
progress, html, divider`.

`text` and `html` sections support Markdown (rendered with marked.js and
sanitized with DOMPurify). See the in-app schema viewer or
`lessons/_TEMPLATE.json` for a complete, minimal example of every field.

## Notes

- Everything runs client-side; no data ever leaves your machine.
- Checklist progress is saved per-lesson in `localStorage`.
- All third-party libraries (Bootstrap, Font Awesome, marked.js, DOMPurify)
  are vendored under `vendor/` — the app has zero external network
  dependencies at runtime.
