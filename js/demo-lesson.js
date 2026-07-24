// demo-lesson.js - a full-featured showcase lesson demonstrating every section type.

const DEMO_LESSON = {
  "id": "demo-ai-prompting-mastery",
  "title": "From AI Answer to Action: Mastering Prompt-Driven Learning",
  "subtitle": "A demo lesson showcasing everything DoIt can render",
  "description": "Learn how to turn any AI explanation into a structured, followable plan — and see every widget DoIt supports along the way.",
  "tags": ["demo", "ai", "productivity", "meta"],
  "icon": "fa-solid fa-wand-magic-sparkles",
  "author": "DoIt Demo",
  "estimatedTime": "12 min",
  "difficulty": "Beginner",
  "sections": [
    { "type": "heading", "level": 2, "text": "Introduction" },
    {
      "type": "text",
      "markdown": "Welcome! This demo lesson is split into **chapters** you can navigate from the sidebar — Introduction, Why, How, and more — instead of one giant scrolling page. Every chapter below is generated from a single `.json` file, so you can see exactly what an AI-produced lesson looks like once DoIt renders it."
    },
    {
      "type": "callout",
      "style": "info",
      "title": "How this file was made",
      "text": "This entire lesson is driven by `js/demo-lesson.js` (and the identical `lessons/demo-ai-prompting-mastery.json`). Nothing here is hand-coded HTML — it's all rendered from JSON, exactly like a lesson an AI would hand you. Each `heading` section starts a new chapter automatically."
    },

    { "type": "heading", "level": 2, "text": "Why this matters" },
    {
      "type": "text",
      "markdown": "AI assistants are great at **explaining** things, but a wall of chat text is a poor place to actually *follow along* while you work. Structuring the answer as steps, checklists, tables, and code makes it something you can actually **do**, not just read."
    },

    { "type": "heading", "level": 2, "text": "How it works" },
    {
      "type": "steps",
      "title": "How to use DoIt with any AI assistant",
      "items": [
        {
          "title": "Ask your question as usual",
          "description": "Chat with your favorite AI assistant about anything — a coding concept, a recipe, a workout plan, how to set up a server, anything."
        },
        {
          "title": "Ask it to format the answer as a DoIt lesson",
          "description": "Paste the schema (see the **View JSON schema** button in the toolbar) or just say: *\"Give me that as a DoIt lesson JSON with steps, a checklist, and a code block.\"*",
          "code": "Give me a DoIt lesson JSON (id, title, sections[]) that teaches me how to set up a Python virtual environment, including steps, a checklist, and example code."
        },
        {
          "title": "Paste or import the JSON",
          "description": "Click **New** to paste the JSON directly, or save the AI's output as a `.json` file and click **Import**."
        },
        {
          "title": "Follow along, check things off",
          "description": "The rendered lesson keeps your place, tracks checklist progress, and gives you copyable code blocks — no more losing the structure in a chat scrollback."
        }
      ]
    },

    { "type": "divider" },
    { "type": "heading", "level": 2, "text": "Text formatting & lists" },
    {
      "type": "columns",
      "items": [
        {
          "title": "Unordered list",
          "markdown": "- Works fully offline\n- No backend or install needed\n- Reads/writes real `.json` files\n- Falls back gracefully"
        },
        {
          "title": "Ordered list",
          "markdown": "1. Ask the AI\n2. Get structured JSON\n3. Import or paste it\n4. Follow the rendered lesson"
        }
      ]
    },

    { "type": "heading", "level": 3, "text": "Feature cards" },
    {
      "type": "cards",
      "columns": 3,
      "items": [
        { "icon": "fa-solid fa-folder-tree", "title": "Local-first", "text": "Reads and writes JSON files straight from a folder on your machine." },
        { "icon": "fa-solid fa-shapes", "title": "Rich content types", "text": "Steps, tables, code, checklists, tabs, accordions, and more." },
        { "icon": "fa-solid fa-robot", "title": "AI-native format", "text": "Any assistant can generate the JSON directly from your conversation." }
      ]
    },

    { "type": "heading", "level": 2, "text": "Reference table" },
    {
      "type": "table",
      "headers": ["Section type", "Best for", "Example use"],
      "rows": [
        ["steps", "Sequential instructions", "Installing software, setup guides"],
        ["checklist", "Trackable tasks", "Pre-flight checks, daily routines"],
        ["table", "Comparisons", "Feature matrices, pricing plans"],
        ["code", "Snippets to copy", "Terminal commands, config files"],
        ["tabs / accordion", "Optional depth", "FAQs, alternative approaches"]
      ]
    },

    { "type": "heading", "level": 2, "text": "Code you can copy" },
    {
      "type": "code",
      "language": "bash",
      "caption": "setup.sh",
      "code": "python -m venv .venv\nsource .venv/bin/activate\npip install -r requirements.txt\npython app.py"
    },

    { "type": "heading", "level": 2, "text": "Track your progress" },
    {
      "type": "checklist",
      "title": "Before you build your own lesson",
      "items": [
        { "text": "I connected (or plan to connect) my lessons folder", "checked": false },
        { "text": "I opened the JSON schema reference", "checked": false },
        { "text": "I asked my AI assistant to output a DoIt-formatted lesson", "checked": false },
        { "text": "I imported or pasted my first real lesson", "checked": false }
      ]
    },

    {
      "type": "progress",
      "label": "Demo lesson completeness",
      "value": 100
    },

    { "type": "heading", "level": 2, "text": "Good to know" },
    {
      "type": "tabs",
      "items": [
        { "label": "Offline & private", "markdown": "Everything runs client-side. Your lessons never leave your machine unless you choose to share the `.json` file yourself." },
        { "label": "Works with any AI", "markdown": "ChatGPT, Claude, Gemini, local models — any assistant that can output JSON can produce a DoIt lesson." },
        { "label": "Editable anytime", "markdown": "Lesson files are plain JSON. Open them in any text editor, tweak content, and re-import or just reload the folder." }
      ]
    },

    {
      "type": "accordion",
      "items": [
        { "title": "What if my browser doesn't support folder access?", "markdown": "DoIt automatically falls back to browser local storage for saving lessons, and you can still **Import** `.json` files from anywhere on disk." },
        { "title": "Can I include raw HTML?", "markdown": "Yes — use a `html` section type. Content is sanitized for safety, so scripts are stripped but layout/styling markup works fine." },
        { "title": "Can checklists remember my progress?", "markdown": "Yes, checklist state is saved per-lesson in your browser automatically." }
      ]
    },

    {
      "type": "quote",
      "text": "The gap between knowing and doing is where most good advice quietly dies. Structure is what carries it across.",
      "author": "DoIt Demo Lesson"
    },

    { "type": "heading", "level": 2, "text": "A custom HTML widget" },
    {
      "type": "html",
      "content": "<div style=\"display:flex;gap:16px;flex-wrap:wrap;align-items:center;\"><div style=\"flex:1;min-width:200px;\"><strong>Need something custom?</strong><p style=\"margin:6px 0 0;color:var(--text-muted);font-size:.9rem;\">The <code>html</code> section type lets an AI hand-craft a small widget — progress rings, badges, embeds — while everything else stays structured.</p></div><span class=\"badge-soft\" style=\"padding:8px 14px;font-size:.8rem;\"><i class=\"fa-solid fa-shield-halved\"></i> Sanitized &amp; safe</span></div>"
    },

    { "type": "divider" },
    {
      "type": "callout",
      "style": "success",
      "title": "You're ready",
      "text": "Open **View JSON schema**, hand it to your AI assistant along with your next question, and turn the answer straight into a followable lesson."
    }
  ]
};
