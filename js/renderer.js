// renderer.js - turns a lesson JSON object into rendered HTML inside #lessonView

const Renderer = (() => {
  let uidCounter = 0;
  const uid = (p) => `${p}-${++uidCounter}-${Date.now().toString(36)}`;

  function md(text) {
    if (!text) return "";
    const raw = marked.parse(text, { breaks: true });
    return DOMPurify.sanitize(raw, { ADD_ATTR: ["target"] });
  }

  function safeHtml(html) {
    return DOMPurify.sanitize(html || "", { ADD_TAGS: ["iframe"], ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "target"] });
  }

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  }

  function iconFor(style) {
    return {
      info: "fa-circle-info", success: "fa-circle-check",
      warning: "fa-triangle-exclamation", danger: "fa-circle-exclamation"
    }[style] || "fa-circle-info";
  }

  function renderHeading(s) {
    const level = s.level && s.level >= 2 && s.level <= 4 ? s.level : 2;
    return `<div class="sec"><h${level} class="sec-heading lvl-${level}">${esc(s.text)}</h${level}></div>`;
  }

  function renderText(s) {
    return `<div class="sec sec-text">${md(s.markdown || s.text || "")}</div>`;
  }

  function renderCallout(s) {
    const style = ["info","success","warning","danger"].includes(s.style) ? s.style : "info";
    return `<div class="sec"><div class="callout callout-${style}">
      <i class="fa-solid ${iconFor(style)}"></i>
      <div>${s.title ? `<div class="callout-title">${esc(s.title)}</div>` : ""}<div>${md(s.text || "")}</div></div>
    </div></div>`;
  }

  function renderSteps(s) {
    const items = (s.items || []).map((it, i) => `
      <li class="step-item">
        <div class="step-num">${i + 1}</div>
        <div class="step-body">
          <div class="step-title">${esc(it.title || `Step ${i + 1}`)}</div>
          ${it.description ? `<div class="step-desc">${md(it.description)}</div>` : ""}
          ${it.code ? renderCode({ language: it.language || "", code: it.code }) : ""}
        </div>
      </li>`).join("");
    return `<div class="sec">${s.title ? `<h3 class="sec-heading lvl-3">${esc(s.title)}</h3>` : ""}<ul class="steps-list">${items}</ul></div>`;
  }

  function renderList(s) {
    const tag = s.ordered ? "ol" : "ul";
    const items = (s.items || []).map(it => {
      const text = typeof it === "string" ? esc(it) : (it.markdown ? md(it.markdown) : esc(it.text || ""));
      return `<li>${text}</li>`;
    }).join("");
    return `<div class="sec sec-text"><${tag}>${items}</${tag}></div>`;
  }

  function renderCards(s) {
    const cols = [2,3,4].includes(s.columns) ? s.columns : 3;
    const items = (s.items || []).map(it => `
      <div class="info-card">
        ${it.icon ? `<i class="${esc(it.icon)}"></i>` : ""}
        <h6>${esc(it.title || "")}</h6>
        <p>${esc(it.text || "")}</p>
      </div>`).join("");
    return `<div class="sec">${s.title ? `<h3 class="sec-heading lvl-3">${esc(s.title)}</h3>` : ""}<div class="card-grid grid-${cols}">${items}</div></div>`;
  }

  function renderColumns(s) {
    const n = (s.items || []).length || 2;
    const cols = Math.min(Math.max(n, 1), 4);
    const items = (s.items || []).map(it => `
      <div class="info-card">
        ${it.title ? `<h6>${esc(it.title)}</h6>` : ""}
        <div class="sec-text">${md(it.markdown || it.text || "")}</div>
      </div>`).join("");
    return `<div class="sec"><div class="card-grid grid-${cols}">${items}</div></div>`;
  }

  function renderTable(s) {
    const headers = (s.headers || []).map(h => `<th>${esc(h)}</th>`).join("");
    const rows = (s.rows || []).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("");
    return `<div class="sec">${s.title ? `<h3 class="sec-heading lvl-3">${esc(s.title)}</h3>` : ""}<div class="table-wrap"><table class="table-doit"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div></div>`;
  }

  function renderCode(s) {
    const id = uid("code");
    return `<div class="sec code-block">
      <div class="code-block-header">
        <span><i class="fa-solid fa-terminal me-1"></i>${esc(s.caption || s.language || "code")}</span>
        <button class="btn-copy" data-copy-target="${id}"><i class="fa-regular fa-copy"></i> Copy</button>
      </div>
      <pre><code id="${id}">${esc(s.code || "")}</code></pre>
    </div>`;
  }

  function renderChecklist(s, ctx) {
    const state = Storage.getChecklistState(ctx.lessonId);
    const items = (s.items || []).map((it, i) => {
      const key = `${ctx.sectionIndex}-${i}`;
      const checked = key in state ? state[key] : !!it.checked;
      const cid = uid("chk");
      return `<li class="${checked ? "checked" : ""}" data-key="${key}">
        <input type="checkbox" id="${cid}" ${checked ? "checked" : ""} data-checklist data-lesson="${ctx.lessonId}" data-key="${key}">
        <label for="${cid}">${esc(it.text || "")}</label>
      </li>`;
    }).join("");
    return `<div class="sec">${s.title ? `<h3 class="sec-heading lvl-3">${esc(s.title)}</h3>` : ""}<ul class="checklist">${items}</ul></div>`;
  }

  function renderQuote(s) {
    return `<div class="sec"><blockquote class="quote-block">${md(s.text || "")}${s.author ? `<span class="quote-author">&mdash; ${esc(s.author)}</span>` : ""}</blockquote></div>`;
  }

  function renderAccordion(s) {
    const groupId = uid("acc");
    const items = (s.items || []).map((it, i) => {
      const itemId = `${groupId}-${i}`;
      return `<div class="accordion-item">
        <h2 class="accordion-header">
          <button class="accordion-button ${i === 0 ? "" : "collapsed"}" type="button" data-bs-toggle="collapse" data-bs-target="#${itemId}">
            ${esc(it.title || "")}
          </button>
        </h2>
        <div id="${itemId}" class="accordion-collapse collapse ${i === 0 ? "show" : ""}" data-bs-parent="#${groupId}">
          <div class="accordion-body">${md(it.markdown || it.text || "")}</div>
        </div>
      </div>`;
    }).join("");
    return `<div class="sec"><div class="accordion accordion-doit" id="${groupId}">${items}</div></div>`;
  }

  function renderTabs(s) {
    const groupId = uid("tabs");
    const navs = (s.items || []).map((it, i) => `
      <li class="nav-item"><button class="nav-link ${i === 0 ? "active" : ""}" data-bs-toggle="tab" data-bs-target="#${groupId}-${i}" type="button">${esc(it.label || `Tab ${i + 1}`)}</button></li>`).join("");
    const panes = (s.items || []).map((it, i) => `
      <div class="tab-pane fade ${i === 0 ? "show active" : ""}" id="${groupId}-${i}">${md(it.markdown || it.text || "")}</div>`).join("");
    return `<div class="sec">
      <ul class="nav nav-tabs-doit">${navs}</ul>
      <div class="tab-content tab-content-doit">${panes}</div>
    </div>`;
  }

  function renderImage(s) {
    return `<div class="sec text-center">
      <img src="${esc(s.src)}" alt="${esc(s.caption || "")}" class="lesson-image">
      ${s.caption ? `<div class="lesson-image-caption">${esc(s.caption)}</div>` : ""}
    </div>`;
  }

  function renderProgress(s) {
    const val = Math.max(0, Math.min(100, Number(s.value) || 0));
    return `<div class="sec progress-wrap">
      <div class="progress-label"><span>${esc(s.label || "Progress")}</span><span>${val}%</span></div>
      <div class="progress"><div class="progress-bar" style="width:${val}%"></div></div>
    </div>`;
  }

  function renderHtmlWidget(s) {
    return `<div class="sec html-widget">${safeHtml(s.content)}</div>`;
  }

  function renderDivider() {
    return `<hr class="divider">`;
  }

  const RENDERERS = {
    heading: renderHeading, text: renderText, callout: renderCallout,
    steps: renderSteps, list: renderList, cards: renderCards, columns: renderColumns,
    table: renderTable, code: renderCode, checklist: renderChecklist, quote: renderQuote,
    accordion: renderAccordion, tabs: renderTabs, image: renderImage,
    progress: renderProgress, html: renderHtmlWidget, divider: renderDivider
  };

  function renderLessonHeader(lesson) {
    const diff = lesson.difficulty ? `<span class="badge-soft badge-diff-${esc(lesson.difficulty)}"><i class="fa-solid fa-signal"></i> ${esc(lesson.difficulty)}</span>` : "";
    const time = lesson.estimatedTime ? `<span class="badge-soft"><i class="fa-regular fa-clock"></i> ${esc(lesson.estimatedTime)}</span>` : "";
    const author = lesson.author ? `<span class="badge-soft"><i class="fa-regular fa-user"></i> ${esc(lesson.author)}</span>` : "";
    const tags = (lesson.tags || []).map(t => `<span class="badge-soft">#${esc(t)}</span>`).join("");
    return `
      <div class="lesson-header">
        <div class="lesson-eyebrow">${lesson.icon ? `<i class="${esc(lesson.icon)}"></i>` : ""} Lesson</div>
        <h1 class="lesson-title">${esc(lesson.title || "Untitled Lesson")}</h1>
        ${lesson.subtitle ? `<div class="lesson-subtitle">${esc(lesson.subtitle)}</div>` : ""}
        <div class="lesson-meta">${diff}${time}${author}${tags}</div>
      </div>`;
  }

  function renderSectionsHtml(sectionsWithIdx, lessonId) {
    return sectionsWithIdx.map(({ s, idx }) => {
      const fn = RENDERERS[s.type];
      if (!fn) return `<div class="sec callout callout-warning"><i class="fa-solid fa-triangle-exclamation"></i><div>Unknown section type: <code>${esc(s.type)}</code></div></div>`;
      try {
        return fn(s, { lessonId, sectionIndex: idx });
      } catch (e) {
        return `<div class="sec callout callout-danger"><i class="fa-solid fa-circle-exclamation"></i><div>Error rendering section ${idx}: ${esc(e.message)}</div></div>`;
      }
    }).join("");
  }

  function render(lesson, container) {
    const header = renderLessonHeader(lesson);
    const sectionsHtml = renderSectionsHtml((lesson.sections || []).map((s, idx) => ({ s, idx })), lesson.id);
    container.innerHTML = header + sectionsHtml;
    wireInteractions(container, lesson.id);
  }

  function isChapterHeading(s) {
    return s && s.type === "heading" && (!s.level || s.level <= 2);
  }

  function getChapters(lesson) {
    const sections = lesson.sections || [];
    const chapters = [];
    let current = null;
    sections.forEach((s, idx) => {
      if (isChapterHeading(s)) {
        current = { title: s.text || `Chapter ${chapters.length + 1}`, sections: [] };
        chapters.push(current);
      } else {
        if (!current) {
          current = { title: "Overview", sections: [] };
          chapters.push(current);
        }
        current.sections.push({ s, idx });
      }
    });
    if (!chapters.length) {
      chapters.push({ title: lesson.title || "Lesson", sections: sections.map((s, idx) => ({ s, idx })) });
    }
    return chapters;
  }

  function renderPager(idx, chapters) {
    const dots = chapters.map((c, i) =>
      `<button class="chapter-dot ${i === idx ? "active" : ""}" data-chapter-goto="${i}" title="${esc(c.title)}"></button>`
    ).join("");
    return `<div class="chapter-pager-inner">
      <button class="btn btn-outline-secondary btn-sm" data-chapter-nav="prev" ${idx === 0 ? "disabled" : ""}>
        <i class="fa-solid fa-arrow-left"></i> Previous
      </button>
      <div class="chapter-dots">${dots}</div>
      <button class="btn btn-primary btn-sm" data-chapter-nav="next" ${idx === chapters.length - 1 ? "disabled" : ""}>
        Next <i class="fa-solid fa-arrow-right"></i>
      </button>
    </div>`;
  }

  function renderChapter(lesson, chapterIndex, container, footerContainer) {
    const chapters = getChapters(lesson);
    const idx = Math.max(0, Math.min(chapterIndex, chapters.length - 1));
    const chapter = chapters[idx];
    const header = idx === 0 ? renderLessonHeader(lesson) : "";
    const chapterHead = `<div class="chapter-head">
        <div class="chapter-eyebrow">Chapter ${idx + 1} of ${chapters.length}</div>
        <h2 class="chapter-title">${esc(chapter.title)}</h2>
      </div>`;
    const body = renderSectionsHtml(chapter.sections, lesson.id);
    container.innerHTML = header + chapterHead + `<div class="chapter-body">${body}</div>`;
    wireInteractions(container, lesson.id);
    if (footerContainer) footerContainer.innerHTML = renderPager(idx, chapters);
    return chapters;
  }

  function wireInteractions(container, lessonId) {
    container.querySelectorAll("[data-copy-target]").forEach(btn => {
      btn.addEventListener("click", () => {
        const codeEl = document.getElementById(btn.getAttribute("data-copy-target"));
        if (!codeEl) return;
        navigator.clipboard.writeText(codeEl.textContent).then(() => {
          const original = btn.innerHTML;
          btn.innerHTML = `<i class="fa-solid fa-check"></i> Copied`;
          setTimeout(() => btn.innerHTML = original, 1500);
        });
      });
    });
    container.querySelectorAll("[data-checklist]").forEach(chk => {
      chk.addEventListener("change", () => {
        const key = chk.getAttribute("data-key");
        const state = Storage.getChecklistState(lessonId);
        state[key] = chk.checked;
        Storage.setChecklistState(lessonId, state);
        chk.closest("li").classList.toggle("checked", chk.checked);
      });
    });
  }

  return { render, getChapters, renderChapter };
})();
