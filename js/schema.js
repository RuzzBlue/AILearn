// schema.js - lesson JSON schema helpers, example template, and human-readable docs

const LESSON_EXAMPLE = {
  "id": "example-lesson",
  "title": "Example Lesson Title",
  "subtitle": "A short one-line summary of what this lesson teaches",
  "description": "A slightly longer description shown in the library card list.",
  "tags": ["example", "template"],
  "icon": "fa-solid fa-graduation-cap",
  "author": "AI Assistant",
  "estimatedTime": "10 min",
  "difficulty": "Beginner",
  "sections": [
    { "type": "heading", "level": 2, "text": "Overview" },
    { "type": "text", "markdown": "This is a **markdown** paragraph. You can use *italics*, `inline code`, [links](https://example.com), and lists." },
    { "type": "callout", "style": "info", "title": "Tip", "text": "Callouts are great for tips, warnings, or important notes." },
    { "type": "steps", "title": "Steps to follow", "items": [
      { "title": "First step", "description": "Explain what to do first.", "code": "" },
      { "title": "Second step", "description": "Explain the next action.", "code": "npm install example" }
    ]},
    { "type": "list", "ordered": false, "items": ["Unordered item one", "Unordered item two"] },
    { "type": "table", "headers": ["Column A", "Column B"], "rows": [["Row 1 A", "Row 1 B"], ["Row 2 A", "Row 2 B"]] },
    { "type": "code", "language": "javascript", "caption": "example.js", "code": "console.log('Hello world');" },
    { "type": "checklist", "items": [ { "text": "Task one", "checked": false }, { "text": "Task two", "checked": false } ] }
  ]
};

const SECTION_TYPES_DOC = [
  { type: "heading", desc: "A section title. Fields: level (2-4), text." },
  { type: "text", desc: "Markdown-rendered paragraph(s). Fields: markdown." },
  { type: "callout", desc: "A highlighted box. Fields: style (info|success|warning|danger), title, text." },
  { type: "steps", desc: "Numbered step-by-step instructions. Fields: title, items:[{title, description, code}]." },
  { type: "list", desc: "Ordered or unordered list. Fields: ordered (bool), items: [string] or [{text, markdown}]." },
  { type: "cards", desc: "Grid of info cards. Fields: columns (2-4), items:[{icon, title, text}]." },
  { type: "columns", desc: "Side-by-side markdown columns. Fields: items:[{title, markdown}]." },
  { type: "table", desc: "Simple data table. Fields: headers:[string], rows:[[string]]." },
  { type: "code", desc: "Syntax-labelled code block with copy button. Fields: language, caption, code." },
  { type: "checklist", desc: "Interactive checkboxes (state saved locally). Fields: items:[{text, checked}]." },
  { type: "quote", desc: "Blockquote callout. Fields: text, author." },
  { type: "accordion", desc: "Collapsible Q&A / details. Fields: items:[{title, markdown}]." },
  { type: "tabs", desc: "Tabbed content. Fields: items:[{label, markdown}]." },
  { type: "image", desc: "An image (local path or URL). Fields: src, caption." },
  { type: "progress", desc: "A progress / mastery bar. Fields: label, value (0-100)." },
  { type: "html", desc: "Raw sanitized HTML widget for custom layouts. Fields: content." },
  { type: "divider", desc: "A horizontal rule separator. No fields." }
];

const LESSON_ROOT_DOC = [
  { field: "id", desc: "Unique slug, also used as filename (letters, numbers, dashes)." },
  { field: "title", desc: "Lesson title shown in the header and library." },
  { field: "subtitle", desc: "Optional one-liner shown under the title." },
  { field: "description", desc: "Optional longer summary shown on the library card." },
  { field: "tags", desc: "Array of strings used for filtering in the library." },
  { field: "icon", desc: "Font Awesome class, e.g. 'fa-solid fa-code'." },
  { field: "author", desc: "Optional author/source label." },
  { field: "estimatedTime", desc: "Optional display string, e.g. '15 min'." },
  { field: "difficulty", desc: "Optional: Beginner | Intermediate | Advanced." },
  { field: "sections", desc: "Array of section objects rendered in order (see below)." }
];

function buildAiPromptText(){
  const rootDesc = LESSON_ROOT_DOC.map(r => `- ${r.field}: ${r.desc}`).join("\n");
  const secDesc = SECTION_TYPES_DOC.map(r => `- ${r.type}: ${r.desc}`).join("\n");
  return `I want you to answer as a "DoIt lesson" - a single JSON object I can import into my DoIt app so your answer renders as an interactive, step-by-step course instead of plain chat text.

Reply with ONLY a valid JSON object (no markdown fences, no extra commentary) matching this exact structure:

ROOT FIELDS:
${rootDesc}

SECTION TYPES (each entry in "sections" has a "type" plus its own fields):
${secDesc}

FULL EXAMPLE (structure to follow):
${JSON.stringify(LESSON_EXAMPLE, null, 2)}

Now, using this exact schema, create a lesson about: [DESCRIBE THE TOPIC OR PASTE YOUR QUESTION HERE]

Break the content into clear sections using "heading" entries (level 2) so it naturally divides into chapters (e.g. Introduction, Why it matters, How it works, etc.), and use the most fitting section types (steps, code, checklist, table, callout, etc.) instead of dumping everything into plain text.`;
}

function buildSchemaHtml(){
  let rows = LESSON_ROOT_DOC.map(r => `<tr><td><code>${r.field}</code></td><td>${r.desc}</td></tr>`).join("");
  let secRows = SECTION_TYPES_DOC.map(r => `<tr><td><code>${r.type}</code></td><td>${r.desc}</td></tr>`).join("");
  return `
  <p class="text-muted">Give this schema to an AI assistant and ask it to answer using this exact JSON structure. Then paste the result into <strong>New Lesson</strong> or save it as a <code>.json</code> file and use <strong>Import</strong>. Just copy this ready for AI prompt:</p>
  <button type="button" class="btn btn-sm btn-outline-info mb-3" id="btnCopyAiPrompt"><i class="fa-regular fa-copy"></i> Copy AI prompt</button>
  <h6 class="mt-3">Root fields</h6>
  <div class="table-wrap mb-3"><table class="table-doit"><thead><tr><th>Field</th><th>Description</th></tr></thead><tbody>${rows}</tbody></table></div>
  <h6>Section types (<code>sections[].type</code>)</h6>
  <div class="table-wrap mb-3"><table class="table-doit"><thead><tr><th>Type</th><th>Description</th></tr></thead><tbody>${secRows}</tbody></table></div>
  <h6>Full example</h6>
  <pre class="schema-pre"><code>${escapeHtml(JSON.stringify(LESSON_EXAMPLE, null, 2))}</code></pre>
  `;
}

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, (m) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
}

function validateLesson(obj){
  const errors = [];
  if(typeof obj !== "object" || obj === null) return ["Root value must be a JSON object."];
  if(!obj.id || typeof obj.id !== "string") errors.push("Missing required string field: id");
  else if(!/^[a-zA-Z0-9_-]+$/.test(obj.id)) errors.push("Field 'id' must only contain letters, numbers, dashes, underscores.");
  if(!obj.title || typeof obj.title !== "string") errors.push("Missing required string field: title");
  if(obj.sections !== undefined && !Array.isArray(obj.sections)) errors.push("Field 'sections' must be an array.");
  if(Array.isArray(obj.sections)){
    obj.sections.forEach((s, i) => {
      if(!s || typeof s !== "object") { errors.push(`sections[${i}] must be an object.`); return; }
      if(!s.type) errors.push(`sections[${i}] is missing a 'type'.`);
    });
  }
  return errors;
}
