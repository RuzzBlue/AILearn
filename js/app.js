// app.js - main application wiring

(() => {
  const els = {
    content: document.getElementById("content"),
    contentScroll: document.getElementById("contentScroll"),
    lessonFooter: document.getElementById("lessonFooter"),
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    btnToggleSidebar: document.getElementById("btnToggleSidebar"),
    sidebarHome: document.getElementById("sidebarHome"),
    sidebarLesson: document.getElementById("sidebarLesson"),
    sidebarStats: document.getElementById("sidebarStats"),
    btnBackToLibrary: document.getElementById("btnBackToLibrary"),
    navLessonIcon: document.getElementById("navLessonIcon"),
    navLessonTitle: document.getElementById("navLessonTitle"),
    navLessonProgress: document.getElementById("navLessonProgress"),
    chapterToc: document.getElementById("chapterToc"),
    searchInput: document.getElementById("searchInput"),
    tagFilters: document.getElementById("tagFilters"),
    courseGrid: document.getElementById("courseGrid"),
    libraryEmpty: document.getElementById("libraryEmpty"),
    folderStatus: document.getElementById("folderStatus"),
    homeView: document.getElementById("homeView"),
    lessonView: document.getElementById("lessonView"),
    btnConnectFolder: document.getElementById("btnConnectFolder"),
    btnConnectFolder2: document.getElementById("btnConnectFolder2"),
    btnNewLesson: document.getElementById("btnNewLesson"),
    btnImportLesson: document.getElementById("btnImportLesson"),
    btnLoadDemo: document.getElementById("btnLoadDemo"),
    btnViewSchema: document.getElementById("btnViewSchema"),
    btnTheme: document.getElementById("btnTheme"),
    importFileInput: document.getElementById("importFileInput"),
    newLessonJson: document.getElementById("newLessonJson"),
    newLessonError: document.getElementById("newLessonError"),
    btnPasteExample: document.getElementById("btnPasteExample"),
    btnValidateJson: document.getElementById("btnValidateJson"),
    btnSaveNewLesson: document.getElementById("btnSaveNewLesson"),
    schemaBody: document.getElementById("schemaBody"),
    toastHost: document.getElementById("toastHost"),
  };

  let lessons = [];
  let activeTag = null;
  let activeLessonId = null;
  let activeLessonData = null;
  let activeChapterIndex = 0;

  const modalNewLesson = new bootstrap.Modal(document.getElementById("modalNewLesson"));
  const modalSchema = new bootstrap.Modal(document.getElementById("modalSchema"));

  function toast(message, variant = "primary", icon = "fa-circle-check") {
    const id = "t" + Date.now();
    const el = document.createElement("div");
    el.className = `toast align-items-center text-bg-${variant} border-0`;
    el.id = id;
    el.innerHTML = `<div class="d-flex">
      <div class="toast-body"><i class="fa-solid ${icon} me-2"></i>${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>`;
    els.toastHost.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 3200 });
    t.show();
    el.addEventListener("hidden.bs.toast", () => el.remove());
  }

  function setFolderStatus() {
    if (Storage.isConnected()) {
      els.folderStatus.innerHTML = `<i class="fa-solid fa-folder-open text-success"></i> Folder connected`;
    } else if (!Storage.fsSupported()) {
      els.folderStatus.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-warning"></i> Browser lacks folder access &mdash; using local storage`;
    } else {
      els.folderStatus.innerHTML = `<i class="fa-solid fa-plug-circle-xmark"></i> Folder not connected`;
    }
  }

  async function loadLibrary(selectId) {
    lessons = await Storage.listLessons();
    lessons.sort((a, b) => (a.data.title || "").localeCompare(b.data.title || ""));
    renderTagFilters();
    renderCourseGrid();
    renderSidebarStats();
    if (selectId) selectLesson(selectId);
  }

  function renderSidebarStats() {
    if (!els.sidebarStats) return;
    els.sidebarStats.innerHTML = `
      <div class="stat-pill"><i class="fa-solid fa-book"></i> ${lessons.length} course${lessons.length === 1 ? "" : "s"}</div>
      <div class="stat-pill"><i class="fa-solid fa-tags"></i> ${allTags().length} tag${allTags().length === 1 ? "" : "s"}</div>
    `;
  }

  function allTags() {
    const set = new Set();
    lessons.forEach(l => (l.data.tags || []).forEach(t => set.add(t)));
    return [...set].sort();
  }

  function renderTagFilters() {
    const tags = allTags();
    els.tagFilters.innerHTML = tags.map(t =>
      `<span class="tag-chip ${activeTag === t ? "active" : ""}" data-tag="${t}">${t}</span>`
    ).join("");
    els.tagFilters.querySelectorAll(".tag-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const tag = chip.getAttribute("data-tag");
        activeTag = activeTag === tag ? null : tag;
        renderTagFilters();
        renderCourseGrid();
      });
    });
  }

  function renderCourseGrid() {
    const query = (els.searchInput.value || "").toLowerCase().trim();
    const filtered = lessons.filter(({ data }) => {
      if (activeTag && !(data.tags || []).includes(activeTag)) return false;
      if (!query) return true;
      const haystack = [data.title, data.subtitle, data.description, ...(data.tags || [])].join(" ").toLowerCase();
      return haystack.includes(query);
    });

    els.libraryEmpty.style.display = filtered.length ? "none" : "block";
    els.libraryEmpty.innerHTML = lessons.length
      ? `<i class="fa-solid fa-filter-circle-xmark fa-2x mb-3 d-block"></i>No courses match your search.`
      : `<i class="fa-solid fa-book-open fa-2x mb-3 d-block"></i>No lessons yet.<br>Connect your <code>lessons</code> folder, import a JSON, or create a new one.`;

    const cards = filtered.map(({ data }) => {
      const diff = data.difficulty ? `<span class="badge-soft badge-diff-${data.difficulty}">${escapeHtml(data.difficulty)}</span>` : "";
      const time = data.estimatedTime ? `<span class="badge-soft"><i class="fa-regular fa-clock"></i> ${escapeHtml(data.estimatedTime)}</span>` : "";
      const chapterCount = (() => { try { return Renderer.getChapters(data).length; } catch (e) { return 0; } })();
      const tags = (data.tags || []).slice(0, 4).map(t => `<span class="badge-soft">#${escapeHtml(t)}</span>`).join("");
      return `
      <div class="course-card ${activeLessonId === data.id ? "active" : ""}" data-id="${data.id}">
        <div class="course-card-top">
          <div class="course-card-icon"><i class="${data.icon || "fa-solid fa-book"}"></i></div>
          <div class="course-card-badges">${diff}${time}</div>
        </div>
        <h3 class="course-card-title">${escapeHtml(data.title || "Untitled")}</h3>
        <p class="course-card-desc">${escapeHtml(data.description || data.subtitle || "")}</p>
        <div class="course-card-tags">${tags}</div>
        <div class="course-card-footer">
          <span class="course-card-chapters"><i class="fa-solid fa-list-ol"></i> ${chapterCount} chapter${chapterCount === 1 ? "" : "s"}</span>
          <button class="btn btn-sm btn-primary">Open <i class="fa-solid fa-arrow-right"></i></button>
        </div>
      </div>`;
    }).join("");
    els.courseGrid.innerHTML = cards;
    els.courseGrid.querySelectorAll(".course-card").forEach(card => {
      card.addEventListener("click", () => selectLesson(card.getAttribute("data-id")));
    });
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  }

  function setSidebarMode(mode) {
    els.sidebarHome.classList.toggle("d-none", mode !== "home");
    els.sidebarLesson.classList.toggle("d-none", mode !== "lesson");
    els.sidebar.classList.toggle("d-none", mode === "home");
  }

  function selectLesson(id, chapterIndex = 0) {
    const found = lessons.find(l => l.data.id === id);
    if (!found) { toast("Lesson not found.", "danger", "fa-triangle-exclamation"); return; }
    activeLessonId = id;
    activeLessonData = found.data;
    els.homeView.hidden = true;
    els.lessonView.hidden = false;
    els.lessonFooter.hidden = false;
    els.content.classList.add("content-lesson");
    setSidebarMode("lesson");
    els.navLessonIcon.innerHTML = `<i class="${found.data.icon || "fa-solid fa-book"}"></i>`;
    els.navLessonTitle.textContent = found.data.title || "Untitled";
    showChapter(chapterIndex);
    closeSidebarOnMobile();
  }

  function showChapter(idx) {
    if (!activeLessonData) return;
    const chapters = Renderer.renderChapter(activeLessonData, idx, els.lessonView, els.lessonFooter);
    activeChapterIndex = Math.max(0, Math.min(idx, chapters.length - 1));
    renderChapterToc(chapters);
    els.navLessonProgress.textContent = `Chapter ${activeChapterIndex + 1} of ${chapters.length}`;
    els.lessonFooter.querySelectorAll("[data-chapter-nav]").forEach(btn => {
      btn.addEventListener("click", () => showChapter(activeChapterIndex + (btn.getAttribute("data-chapter-nav") === "next" ? 1 : -1)));
    });
    els.lessonFooter.querySelectorAll("[data-chapter-goto]").forEach(btn => {
      btn.addEventListener("click", () => showChapter(Number(btn.getAttribute("data-chapter-goto"))));
    });
    els.contentScroll.scrollTop = 0;
  }

  function renderChapterToc(chapters) {
    els.chapterToc.innerHTML = chapters.map((c, i) => `
      <div class="chapter-toc-item ${i === activeChapterIndex ? "active" : ""}" data-chapter-idx="${i}">
        <span class="chapter-toc-num">${i + 1}</span>
        <span class="chapter-toc-title">${escapeHtml(c.title)}</span>
      </div>`).join("");
    els.chapterToc.querySelectorAll("[data-chapter-idx]").forEach(item => {
      item.addEventListener("click", () => showChapter(Number(item.getAttribute("data-chapter-idx"))));
    });
  }

  function showLibrary() {
    activeLessonId = null;
    activeLessonData = null;
    els.homeView.hidden = false;
    els.lessonView.hidden = true;
    els.lessonFooter.hidden = true;
    els.content.classList.remove("content-lesson");
    setSidebarMode("home");
    renderCourseGrid();
  }
  els.btnBackToLibrary.addEventListener("click", showLibrary);

  function closeSidebarOnMobile() {
    if (window.innerWidth < 992) {
      els.sidebar.classList.remove("open");
      els.sidebarBackdrop.classList.remove("show");
    }
  }

  // ---- Sidebar toggle (mobile) ----
  els.btnToggleSidebar.addEventListener("click", () => {
    els.sidebar.classList.toggle("open");
    els.sidebarBackdrop.classList.toggle("show");
  });
  els.sidebarBackdrop.addEventListener("click", closeSidebarOnMobile);

  // ---- Search ----
  els.searchInput.addEventListener("input", renderCourseGrid);

  // ---- Theme ----
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("doit_theme", theme);
    els.btnTheme.innerHTML = theme === "dark"
      ? `<i class="fa-solid fa-circle-half-stroke"></i>`
      : `<i class="fa-solid fa-moon"></i>`;
  }
  els.btnTheme.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  });
  applyTheme(localStorage.getItem("doit_theme") || "dark");

  // ---- Connect folder ----
  async function handleConnectFolder() {
    if (!Storage.fsSupported()) {
      toast("Your browser doesn't support folder access. Use Import or New Lesson instead (data is stored locally in this browser).", "warning", "fa-triangle-exclamation");
      return;
    }
    try {
      await Storage.connectFolder();
      setFolderStatus();
      await loadLibrary();
      toast("Lessons folder connected.", "success");
    } catch (e) {
      if (e.name !== "AbortError") toast("Could not connect folder: " + e.message, "danger", "fa-triangle-exclamation");
    }
  }
  els.btnConnectFolder.addEventListener("click", handleConnectFolder);
  els.btnConnectFolder2.addEventListener("click", handleConnectFolder);

  // ---- New Lesson modal ----
  function showJsonError(msgOrList) {
    const list = Array.isArray(msgOrList) ? msgOrList : [msgOrList];
    els.newLessonError.style.setProperty("display", "block", "important");
    els.newLessonError.innerHTML = `<i class="fa-solid fa-triangle-exclamation me-1"></i>` + list.join("<br>");
  }
  function clearJsonError() {
    els.newLessonError.style.display = "none";
    els.newLessonError.innerHTML = "";
  }

  els.btnNewLesson.addEventListener("click", () => {
    clearJsonError();
    els.newLessonJson.value = "";
    modalNewLesson.show();
  });

  els.btnPasteExample.addEventListener("click", () => {
    els.newLessonJson.value = JSON.stringify(LESSON_EXAMPLE, null, 2);
    clearJsonError();
  });

  function parseAndValidate() {
    const raw = els.newLessonJson.value.trim();
    if (!raw) { showJsonError("Paste JSON content first."); return null; }
    let obj;
    try { obj = JSON.parse(raw); }
    catch (e) { showJsonError("Invalid JSON: " + e.message); return null; }
    const errors = validateLesson(obj);
    if (errors.length) { showJsonError(errors); return null; }
    clearJsonError();
    return obj;
  }

  els.btnValidateJson.addEventListener("click", () => {
    const obj = parseAndValidate();
    if (obj) toast("JSON looks valid! Ready to save.", "success");
  });

  els.btnSaveNewLesson.addEventListener("click", async () => {
    const obj = parseAndValidate();
    if (!obj) return;
    const existing = lessons.find(l => l.data.id === obj.id);
    if (existing && !confirm(`A lesson with id "${obj.id}" already exists. Overwrite it?`)) return;
    try {
      const result = await Storage.saveLesson(obj);
      modalNewLesson.hide();
      await loadLibrary(obj.id);
      if (result.mode === "fallback") {
        toast(`Saved to local browser storage as ${result.fileName}. Connect a folder to save real files.`, "success");
      } else {
        toast(`Saved ${result.fileName} to your lessons folder.`, "success");
      }
    } catch (e) {
      toast("Failed to save lesson: " + e.message, "danger", "fa-triangle-exclamation");
    }
  });

  // ---- Import ----
  els.btnImportLesson.addEventListener("click", () => els.importFileInput.click());
  els.importFileInput.addEventListener("change", async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    let ok = 0, fail = 0, lastId = null;
    for (const file of files) {
      try {
        const text = await file.text();
        const obj = JSON.parse(text);
        const errors = validateLesson(obj);
        if (errors.length) throw new Error(errors.join(" "));
        await Storage.saveLesson(obj);
        lastId = obj.id;
        ok++;
      } catch (err) {
        fail++;
        console.warn("Import failed for", file.name, err);
      }
    }
    await loadLibrary(lastId);
    if (ok) toast(`Imported ${ok} lesson${ok > 1 ? "s" : ""}.`, "success");
    if (fail) toast(`${fail} file${fail > 1 ? "s" : ""} failed to import (invalid schema).`, "danger", "fa-triangle-exclamation");
  });

  // ---- Demo lesson ----
  els.btnLoadDemo.addEventListener("click", async () => {
    try {
      const existing = lessons.find(l => l.data.id === DEMO_LESSON.id);
      if (!existing) {
        await Storage.saveLesson(DEMO_LESSON);
        await loadLibrary(DEMO_LESSON.id);
      } else {
        selectLesson(DEMO_LESSON.id);
      }
      toast("Demo lesson loaded.", "success");
    } catch (e) {
      toast("Could not load demo: " + e.message, "danger", "fa-triangle-exclamation");
    }
  });

  // ---- Schema modal ----
  els.btnViewSchema.addEventListener("click", () => {
    els.schemaBody.innerHTML = buildSchemaHtml();
    modalSchema.show();
    const btnCopyPrompt = document.getElementById("btnCopyAiPrompt");
    if (btnCopyPrompt) {
      btnCopyPrompt.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(buildAiPromptText());
          toast("AI prompt copied to clipboard.", "success", "fa-circle-check");
        } catch {
          toast("Could not copy automatically. Select and copy manually.", "danger", "fa-triangle-exclamation");
        }
      });
    }
  });

  // ---- Init ----
  (async function init() {
    setFolderStatus();
    setSidebarMode("home");
    const restored = await Storage.tryRestoreHandle();
    setFolderStatus();
    await loadLibrary();
    if (restored) toast("Reconnected to your lessons folder.", "success");
  })();
})();
