/*
 * app.js: behaviour only. All copy and timings come from window.DEFS (js/defs.js).
 *
 * Routes:
 *   ./                      → compose a chat (question, then Claude's reply), then share it
 *   ./#draft=<base64url>    → compose, with the question already filled in
 *   ./?c=<base64url json>   → play a shared chat  ({ q, a, t })
 *   ./?q=…&a=…[&t=…]        → play a shared chat  (plain, hand-written links)
 */
(() => {
  "use strict";

  const D = window.DEFS;
  const T = D.timing;
  const $ = (id) => document.getElementById(id);

  /* ───────────── helpers ───────────── */

  const getDef = (path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), D);
  const fmt = (tpl, vars = {}) =>
    String(tpl).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  const rand = (min, max) => min + Math.random() * (max - min);
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const truncate = (s, n) => {
    const one = s.replace(/\s+/g, " ").trim();
    return one.length > n ? one.slice(0, n - 1).trimEnd() + "…" : one;
  };
  const isMobile = () => window.matchMedia("(max-width: 800px)").matches;

  /** Endless shuffled bag: no repeats until every item has been used. */
  function bag(items) {
    let pool = [];
    let last;
    return () => {
      if (!pool.length) {
        pool = items.slice().sort(() => Math.random() - 0.5);
        if (pool.length > 1 && pool[pool.length - 1] === last) pool.unshift(pool.pop());
      }
      return (last = pool.pop());
    };
  }

  /* base64url <-> UTF-8 JSON, so emoji and accents survive the trip. */
  function encodePayload(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decodePayload(str) {
    let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  const thinkMin = Math.min(...T.thinkingChoices);
  const thinkMax = Math.max(...T.thinkingChoices);
  function clampThink(t) {
    const n = Number(t);
    return clamp(Number.isFinite(n) && n > 0 ? n : T.thinkingDefaultSeconds, thinkMin, thinkMax);
  }

  const baseUrl = () => location.href.split(/[?#]/)[0];
  const playLink = (data) => baseUrl() + "?c=" + encodePayload({ q: data.q, a: data.a, t: data.t });

  function readLink() {
    const params = new URLSearchParams(location.search);
    let data;
    if (params.has("c")) data = decodePayload(params.get("c"));
    else if (params.has("q")) data = { q: params.get("q"), a: params.get("a"), t: params.get("t") };
    else return null;

    if (!data || typeof data.q !== "string" || typeof data.a !== "string" || !data.q.trim() || !data.a.trim()) {
      throw new Error("bad link");
    }
    return { q: data.q, a: data.a, t: clampThink(data.t) };
  }

  function readDraft() {
    const m = location.hash.match(/^#draft=(.+)$/);
    if (!m) return null;
    history.replaceState(null, "", baseUrl());
    try {
      const d = decodePayload(m[1]);
      return typeof d.q === "string" && d.q.trim() ? { q: d.q.trim() } : null;
    } catch {
      return null;
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand("copy");
      ta.remove();
      return !!ok;
    }
  }

  /* ───────────── icons (drawn, not text) ───────────── */

  const ICON_PATHS = {
    sidebar: '<rect x="2.5" y="3.5" width="15" height="13" rx="2.5"/><path d="M7.5 3.5v13"/>',
    plus: '<path d="M10 4.5v11M4.5 10h11"/>',
    chat: '<path d="M4 4.5h12A1.5 1.5 0 0 1 17.5 6v7a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3H4A1.5 1.5 0 0 1 2.5 13V6A1.5 1.5 0 0 1 4 4.5z"/>',
    folder: '<path d="M2.5 6A1.5 1.5 0 0 1 4 4.5h3.5l2 2H16A1.5 1.5 0 0 1 17.5 8v6.5A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5z"/>',
    share: '<path d="M10 12.5V3M6.5 6.5 10 3l3.5 3.5M4.5 10v5.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V10"/>',
    chevron: '<path d="m6 8 4 4 4-4"/>',
    "chevron-right": '<path d="m8 6 4 4-4 4"/>',
    "arrow-up": '<path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" stroke-width="2"/>',
    sliders: '<path d="M3 6h9M15 6h2M3 14h3M9 14h8"/><circle cx="13.5" cy="6" r="1.5"/><circle cx="7.5" cy="14" r="1.5"/>',
    x: '<path d="m5 5 10 10M15 5 5 15"/>',
    link: '<path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.5-2.5a3 3 0 0 0-4.2-4.2l-.8.8M11.5 8.5a3 3 0 0 0-4.2 0L4.8 11a3 3 0 0 0 4.2 4.2l.8-.8"/>',
    copy: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>',
    check: '<path d="m4.5 10.5 3.5 3.5 7.5-8"/>',
    retry: '<path d="M16 10a6 6 0 1 1-1.8-4.3M16.2 3v3h-3"/>',
    edit: '<path d="M12.5 4.5l3 3L8 15H5v-3z"/>',
    download: '<path d="M10 3.5v9M6 9l4 4 4-4M4 16.5h12"/>',
    "thumb-up": '<path d="M6.5 9v7.5H4a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM6.5 9l3-5.5a1.8 1.8 0 0 1 2.3 2L11 9h4.3a1.5 1.5 0 0 1 1.5 1.8l-1 4.5a1.5 1.5 0 0 1-1.5 1.2H6.5"/>',
  };
  ICON_PATHS["thumb-down"] = `<g transform="matrix(1 0 0 -1 0 20)">${ICON_PATHS["thumb-up"]}</g>`;

  const icon = (name, size = 18) =>
    `<svg class="icon" viewBox="0 0 20 20" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;

  function applyIcons(root = document) {
    root.querySelectorAll("[data-icon]").forEach((el) => {
      if (!el.querySelector(":scope > svg.icon")) el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon));
    });
  }

  /* ───────────── copy injection ───────────── */

  function applyDefs() {
    document.querySelectorAll("[data-def]").forEach((el) => {
      el.textContent = getDef(el.dataset.def) ?? "";
    });
    document.querySelectorAll("[data-def-aria-label]").forEach((el) => {
      const label = getDef(el.dataset.defAriaLabel) ?? "";
      el.setAttribute("aria-label", label);
      el.setAttribute("title", label);
    });

    document.title = D.meta.title;
    document.querySelector('meta[name="description"]').content = D.meta.description;
    $("user-initial").textContent = Array.from(D.user.name)[0] || "";

    const h = new Date().getHours();
    const g = D.greetings;
    $("greeting-text").textContent =
      h >= 5 && h < 12 ? g.morning : h >= 12 && h < 17 ? g.afternoon : h >= 17 && h < 22 ? g.evening : g.night;
  }

  /* ───────────── shared chrome ───────────── */

  const app = $("app");
  const ui = {
    thread: $("thread"),
    convo: $("conversation"),
    title: $("chat-title"),
    recents: $("recents-list"),
    composer: $("composer"),
    composerWrap: $("composer-wrap"),
    input: $("composer-input"),
    fake: $("fake-input"),
    typed: $("typed"),
    send: $("send-btn"),
    thinkPicker: $("think-picker"),
    thinkSelect: $("think-select"),
    modelLabel: $("model-label"),
    shareBtn: $("share-btn"),
    dialog: $("share-dialog"),
    shareLink: $("share-link"),
    shareOpen: $("share-open"),
    shareCopy: $("share-copy"),
    shareCopyLabel: $("share-copy-label"),
    loadError: $("load-error"),
    makeOwn: $("make-own"),
    cursor: $("fake-cursor"),
  };

  function initSidebar() {
    const toggle = () => {
      if (isMobile()) app.classList.toggle("sidebar-open");
      else app.classList.toggle("sidebar-collapsed");
    };
    $("sidebar-toggle").addEventListener("click", toggle);
    $("sidebar-open").addEventListener("click", toggle);
    $("scrim").addEventListener("click", () => app.classList.remove("sidebar-open"));
  }

  /** Fill "Recents". onPick(example, event) may preventDefault to handle it in-page. */
  function renderRecents(onPick, current) {
    ui.recents.textContent = "";
    const items = current ? [{ ...current, current: true }, ...D.examples] : D.examples;
    items.forEach((ex) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "recent" + (ex.current ? " active" : "");
      a.textContent = ex.title;
      a.href = ex.current ? location.href : playLink({ ...ex, t: ex.t || T.thinkingDefaultSeconds });
      a.addEventListener("click", (e) => {
        app.classList.remove("sidebar-open");
        if (ex.current) return e.preventDefault();
        if (onPick) onPick(ex, e);
      });
      li.appendChild(a);
      ui.recents.appendChild(li);
    });
  }

  function setTitle(text) {
    ui.title.textContent = text ? truncate(text, T.titleMaxChars) : "";
    document.title = text ? fmt(D.meta.chatTitle, { title: truncate(text, T.titleMaxChars) }) : D.meta.title;
  }

  function setEmpty(empty) {
    app.classList.toggle("is-empty", empty);
  }

  function autosize() {
    ui.input.style.height = "auto";
    ui.input.style.height = Math.min(ui.input.scrollHeight, 240) + "px";
  }

  const scrollToEnd = () => (ui.thread.scrollTop = ui.thread.scrollHeight);

  /* ───────────── message building ───────────── */

  function actionButton(name, label, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "action-btn";
    b.setAttribute("aria-label", label);
    b.dataset.tip = label;
    b.innerHTML = icon(name, 16);
    b.addEventListener("click", () => onClick(b));
    return b;
  }

  /** Briefly swap a button to a check mark with a confirmation tooltip. */
  function flashDone(b, name, label, doneLabel) {
    // Only one confirmation at a time, so tooltips never overlap.
    b.parentElement.querySelectorAll(".confirmed").forEach((other) => other !== b && other._restore());
    clearTimeout(b._timer);
    b.innerHTML = icon("check", 16);
    b.dataset.tip = doneLabel;
    b.classList.add("confirmed");
    b._restore = () => {
      clearTimeout(b._timer);
      b.innerHTML = icon(name, 16);
      b.dataset.tip = label;
      b.classList.remove("confirmed");
    };
    b._timer = setTimeout(b._restore, 1600);
  }

  /** Plain text copy (used for the user's own message). */
  function copyAction(getText) {
    return actionButton("copy", D.ui.copy, async (b) => {
      if (await copyText(getText())) flashDone(b, "copy", D.ui.copy, D.ui.copied);
    });
  }

  /**
   * Copy a whole Claude response: rich HTML for docs/chat apps, plus the raw
   * Markdown as plain text for editors and terminals.
   */
  async function copyResponse(markdown) {
    try {
      const html = window.Markdown.render(markdown);
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([markdown], { type: "text/plain" }),
          "text/html": new Blob([html], { type: "text/html" }),
        }),
      ]);
      return true;
    } catch {
      return copyText(markdown);
    }
  }

  function copyResponseAction(getMarkdown) {
    return actionButton("copy", D.ui.copyResponse, async (b) => {
      if (await copyResponse(getMarkdown())) flashDone(b, "copy", D.ui.copyResponse, D.ui.copied);
    });
  }

  function slugify(text) {
    const slug = text
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    // Trim to length at a word boundary rather than mid-word.
    const short = slug.length > T.fileNameMaxChars ? slug.slice(0, T.fileNameMaxChars + 1).replace(/-[^-]*$/, "") : slug;
    return short || slug.slice(0, T.fileNameMaxChars) || D.download.fallbackSlug;
  }

  /** Download the chat as a Markdown document. */
  function downloadAction(getChat) {
    return actionButton("download", D.ui.download, (b) => {
      const { q, a } = getChat();
      const doc = fmt(D.download.template, { question: q.trim(), answer: a.trim() });
      const url = URL.createObjectURL(new Blob([doc], { type: "text/markdown;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = fmt(D.download.fileName, { slug: slugify(q) });
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      flashDone(b, "download", D.ui.download, D.ui.downloaded);
    });
  }

  function toggleAction(name, label) {
    return actionButton(name, label, (b) => {
      const on = !b.classList.contains("on");
      b.parentElement.querySelectorAll(".action-btn.on").forEach((x) => x.classList.remove("on"));
      b.classList.toggle("on", on);
    });
  }

  function addUserMessage(text, actions = []) {
    const row = document.createElement("div");
    row.className = "msg msg-user";
    const bubble = document.createElement("div");
    bubble.className = "user-bubble";
    bubble.textContent = text;
    row.appendChild(bubble);
    if (actions.length) {
      const bar = document.createElement("div");
      bar.className = "msg-actions";
      actions.forEach((a) => bar.appendChild(a));
      row.appendChild(bar);
    }
    ui.convo.appendChild(row);
    return row;
  }

  function addAssistantMessage() {
    const row = document.createElement("div");
    row.className = "msg msg-assistant";
    row.innerHTML = `
      <div class="thinking" hidden>
        <span class="thinking-spinner" aria-hidden="true"></span>
        <span class="thinking-word"></span>
        <span class="thinking-meta"></span>
      </div>
      <div class="answer md"></div>
      <div class="msg-footer">
        <span class="footer-mark" aria-hidden="true"></span>
        <div class="msg-actions"></div>
      </div>`;
    row.querySelector(".footer-mark").textContent = D.brand.mark;
    ui.convo.appendChild(row);
    return {
      row,
      thinking: row.querySelector(".thinking"),
      spinner: row.querySelector(".thinking-spinner"),
      word: row.querySelector(".thinking-word"),
      meta: row.querySelector(".thinking-meta"),
      answer: row.querySelector(".answer"),
      mark: row.querySelector(".footer-mark"),
      actions: row.querySelector(".msg-actions"),
    };
  }

  /** Collapse the thinking row into "Thought for Ns ›", expandable to show the words used. */
  function finishThinking(msg, seconds, words) {
    const box = msg.thinking;
    box.hidden = false;
    box.className = "thought";
    box.textContent = "";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thought-toggle";
    btn.setAttribute("aria-expanded", "false");
    const label = document.createElement("span");
    label.textContent = fmt(D.play.thoughtFor, { seconds });
    btn.appendChild(label);
    btn.insertAdjacentHTML("beforeend", icon("chevron-right", 14));

    const list = document.createElement("div");
    list.className = "thought-body";
    list.hidden = true;
    words.forEach((w) => {
      const p = document.createElement("p");
      p.textContent = fmt(D.play.thinkingTemplate, { word: w });
      list.appendChild(p);
    });

    btn.addEventListener("click", () => {
      list.hidden = !list.hidden;
      btn.setAttribute("aria-expanded", String(!list.hidden));
    });
    box.append(btn, list);
  }

  const sampleWords = (n) => {
    const next = bag(D.thinkingWords);
    return Array.from({ length: n }, next);
  };

  /* ───────────── share dialog ───────────── */

  function openShare(data) {
    const link = playLink(data);
    ui.shareLink.value = link;
    ui.shareOpen.href = link;
    ui.shareCopyLabel.textContent = D.share.copy;
    if (ui.dialog.showModal) ui.dialog.showModal();
    else ui.dialog.setAttribute("open", "");
    ui.shareLink.select();
  }
  ui.shareCopy.addEventListener("click", async () => {
    if (!(await copyText(ui.shareLink.value))) return ui.shareLink.select();
    ui.shareCopyLabel.textContent = D.share.copied;
    setTimeout(() => (ui.shareCopyLabel.textContent = D.share.copy), 1600);
  });
  ui.dialog.addEventListener("click", (e) => {
    if (e.target === ui.dialog) ui.dialog.close(); // click on backdrop
  });

  /* ───────────── compose mode ───────────── */

  function initCreate({ draft, error } = {}) {
    const state = {
      q: draft?.q || "",
      a: draft?.a || "",
      t: T.thinkingDefaultSeconds,
      editing: draft?.q ? "a" : "q",
    };

    ui.thinkPicker.hidden = false;
    ui.modelLabel.hidden = true;
    T.thinkingChoices.forEach((s) => {
      const o = document.createElement("option");
      o.value = s;
      o.textContent = fmt(D.create.thinkOption, { seconds: s });
      ui.thinkSelect.appendChild(o);
    });
    ui.thinkSelect.value = state.t;
    ui.thinkSelect.addEventListener("change", () => {
      state.t = Number(ui.thinkSelect.value);
      renderMessages();
    });

    const edit = (which) => {
      state.editing = which;
      renderMessages();
      loadComposer();
    };

    function renderMessages() {
      ui.convo.textContent = "";
      const showQ = state.q && state.editing !== "q";
      const showA = state.a && state.editing !== "a";
      if (showQ) addUserMessage(state.q, [actionButton("edit", D.ui.edit, () => edit("q"))]);
      if (showA) {
        const msg = addAssistantMessage();
        finishThinking(msg, state.t, sampleWords(Math.max(1, Math.round((state.t * 1000) / T.wordSwap))));
        msg.answer.innerHTML = window.Markdown.render(state.a);
        msg.actions.append(
          copyResponseAction(() => state.a),
          downloadAction(() => state),
          actionButton("edit", D.ui.edit, () => edit("a"))
        );
      }
      setEmpty(!showQ && !showA);
      ui.loadError.hidden = true;
      $("greeting").hidden = false;
      ui.shareBtn.hidden = !(state.q && state.a);
      setTitle(state.q);
      scrollToEnd();
    }

    function loadComposer() {
      ui.composerWrap.classList.toggle("is-hidden", !state.editing);
      if (!state.editing) return;
      ui.input.placeholder = state.editing === "q" ? D.create.questionPlaceholder : D.create.answerPlaceholder;
      ui.input.value = state[state.editing];
      ui.send.disabled = !ui.input.value.trim();
      autosize();
      ui.input.focus();
    }

    ui.input.addEventListener("input", () => {
      ui.send.disabled = !ui.input.value.trim();
      autosize();
    });
    ui.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        ui.composer.requestSubmit();
      }
    });
    ui.composer.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ui.input.value.trim();
      if (!text || !state.editing) return;
      state[state.editing] = text;
      state.editing = state.editing === "q" && !state.a ? "a" : null;
      renderMessages();
      loadComposer();
      if (!state.editing) openShare(state);
    });
    ui.shareBtn.addEventListener("click", () => openShare(state));

    renderRecents((ex, e) => {
      e.preventDefault();
      Object.assign(state, { q: ex.q, a: ex.a, t: T.thinkingDefaultSeconds, editing: null });
      ui.thinkSelect.value = state.t;
      renderMessages();
      loadComposer();
    });

    renderMessages();
    loadComposer();
    if (error) {
      ui.loadError.hidden = false;
      $("greeting").hidden = true;
    }
  }

  /* ───────────── play mode ───────────── */

  function initPlay(data) {
    app.classList.add("is-playing");
    ui.input.hidden = true;
    ui.fake.hidden = false;
    ui.fake.dataset.placeholder = D.ui.composerPlaceholder;

    /*
     * The whole fake session lives on this one link. The shared chat plus the
     * example chats in the sidebar are switched between in-page, so the shared
     * chat is always one click away.
     */
    const chatFrom = (src, title) => ({
      title: title || truncate(src.q, T.titleMaxChars),
      q: src.q,
      a: src.a,
      t: clampThink(src.t || T.thinkingDefaultSeconds),
    });
    const main = chatFrom(data);
    const examples = D.examples.map((ex) => chatFrom(ex, ex.title));
    let active = main;
    let mainListed = false; // appears in Recents once it's been "sent" (or you leave it)

    function renderPlayRecents() {
      ui.recents.textContent = "";
      const items = mainListed ? [main, ...examples] : examples;
      items.forEach((chat) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.className = "recent" + (chat === active && (chat !== main || mainListed) ? " active" : "");
        a.textContent = chat.title;
        a.href = chat === main ? location.href : playLink(chat); // still works in a new tab
        a.addEventListener("click", (e) => {
          e.preventDefault();
          app.classList.remove("sidebar-open");
          if (chat !== active) openChat(chat);
        });
        li.appendChild(a);
        ui.recents.appendChild(li);
      });
    }

    const nextWord = bag(D.thinkingWords);

    /*
     * Timing. Esc ("skip") makes every pending and future sleep instant.
     * Switching chats cancels the running animation: its pending sleep rejects,
     * so it stops before touching the page again.
     */
    const CANCELLED = Symbol("cancelled");
    let fast = false;
    let token = { cancelled: false };
    const pending = new Set();
    function sleep(ms) {
      const tok = token;
      if (tok.cancelled) return Promise.reject(CANCELLED);
      if (fast) return Promise.resolve();
      return new Promise((resolve, reject) => {
        const entry = () => {
          clearTimeout(timer);
          pending.delete(entry);
          if (tok.cancelled) reject(CANCELLED);
          else resolve();
        };
        const timer = setTimeout(entry, ms);
        pending.add(entry);
      });
    }
    const flushPending = () => [...pending].forEach((done) => done());
    const skip = () => {
      if (fast) return;
      fast = true;
      ui.cursor.classList.add("instant");
      flushPending();
    };
    const cancelRun = () => {
      token.cancelled = true;
      flushPending();
      token = { cancelled: false };
    };
    document.addEventListener("keydown", (e) => e.key === "Escape" && !ui.dialog.open && skip());

    /* fake mouse */
    const TIP = { x: 4, y: 3 }; // where the arrow's point sits inside the cursor svg
    let cursorPos = null;
    function placeCursor(x, y, animate) {
      ui.cursor.style.transitionDuration = animate && !fast ? T.cursorMove + "ms" : "0ms";
      ui.cursor.style.transform = `translate(${x - TIP.x}px, ${y - TIP.y}px)`;
      cursorPos = { x, y };
    }
    async function moveCursorTo(target, fx = 0.5, fy = 0.5) {
      const r = target.getBoundingClientRect();
      if (!cursorPos) {
        placeCursor(window.innerWidth * 0.82, window.innerHeight * 0.9, false);
        void ui.cursor.offsetWidth; // commit the start position before animating
      }
      ui.cursor.classList.add("visible");
      placeCursor(r.left + r.width * fx, r.top + r.height * fy, true);
      await sleep(T.cursorMove);
    }
    async function click(target) {
      ui.cursor.classList.add("clicking");
      target.classList.add("pressed");
      try {
        await sleep(T.clickHold);
      } finally {
        ui.cursor.classList.remove("clicking");
        target.classList.remove("pressed");
      }
      await sleep(T.afterClick);
    }

    /* typing */
    function setTyped(text) {
      ui.typed.textContent = text;
      ui.fake.classList.toggle("is-empty", !text);
      ui.send.disabled = !text;
    }
    async function typeOut(text) {
      let shown = "";
      for (const ch of Array.from(text)) {
        if (fast) break;
        shown += ch;
        setTyped(shown);
        ui.fake.scrollTop = ui.fake.scrollHeight;
        await sleep(rand(T.typeMin, T.typeMax) + (/[.,!?;:]/.test(ch) ? T.punctuationPause : 0));
      }
      setTyped(text);
    }

    async function think(msg, seconds) {
      const started = performance.now();
      const used = [];
      let frame = 0;
      const frames = D.spinnerFrames;
      const tickSpinner = () => (msg.spinner.textContent = frames[frame++ % frames.length]);
      const swapWord = () => {
        const w = nextWord();
        used.push(w);
        msg.word.textContent = fmt(D.play.thinkingTemplate, { word: w });
        msg.word.classList.remove("swap");
        void msg.word.offsetWidth;
        msg.word.classList.add("swap");
      };
      const tickMeta = () =>
        (msg.meta.textContent = fmt(D.play.thinkingMeta, {
          seconds: Math.floor((performance.now() - started) / 1000),
        }));

      msg.thinking.hidden = false;
      tickSpinner();
      swapWord();
      tickMeta();
      const timers = [
        setInterval(tickSpinner, T.spinnerFrame),
        setInterval(swapWord, T.wordSwap),
        setInterval(tickMeta, 250),
      ];
      try {
        await sleep(seconds * 1000);
      } finally {
        timers.forEach(clearInterval);
      }
      finishThinking(msg, seconds, used);
    }

    function addStreamCaret(container) {
      let target = container;
      while (target.lastElementChild && target.lastElementChild.tagName !== "BR") target = target.lastElementChild;
      const caret = document.createElement("span");
      caret.className = "stream-caret";
      target.appendChild(caret);
    }

    async function streamAnswer(msg, text) {
      const tokens = text.match(/\s+|\S+/g) || [];
      let shown = "";
      let i = 0;
      while (i < tokens.length && !fast) {
        const n = randInt(T.chunkTokensMin, T.chunkTokensMax);
        shown += tokens.slice(i, i + n).join("");
        i += n;
        msg.answer.innerHTML = window.Markdown.render(shown);
        addStreamCaret(msg.answer);
        scrollToEnd();
        await sleep(rand(T.chunkDelayMin, T.chunkDelayMax));
      }
      msg.answer.innerHTML = window.Markdown.render(text);
      scrollToEnd();
    }

    /* after a chat: the composer becomes real, and sending starts your own chat */
    let replyReady = false;
    function enableReply() {
      ui.fake.hidden = true;
      ui.input.hidden = false;
      ui.input.value = "";
      ui.input.placeholder = D.ui.replyPlaceholder;
      ui.send.disabled = true;
      ui.makeOwn.hidden = false;
      if (replyReady) return;
      replyReady = true;
      ui.input.addEventListener("input", () => {
        ui.send.disabled = !ui.input.value.trim();
        autosize();
      });
      ui.input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          ui.composer.requestSubmit();
        }
      });
      ui.composer.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = ui.input.value.trim();
        if (text) location.href = baseUrl() + "#draft=" + encodePayload({ q: text });
      });
    }

    function finishActions(msg, chat) {
      msg.row.classList.remove("is-busy");
      msg.actions.append(
        copyResponseAction(() => chat.a),
        downloadAction(() => chat),
        toggleAction("thumb-up", D.ui.goodResponse),
        toggleAction("thumb-down", D.ui.badResponse),
        actionButton("retry", D.ui.retry, () => play(chat))
      );
    }

    /** Clear the stage back to an empty, untouched composer. */
    function resetStage() {
      fast = false;
      cursorPos = null;
      ui.cursor.classList.remove("visible", "instant", "clicking");
      ui.convo.textContent = "";
      ui.fake.hidden = false;
      ui.input.hidden = true;
      ui.makeOwn.hidden = true;
      ui.composer.classList.remove("focused");
      setTyped("");
    }

    /** Show a chat as already finished (switching to it from the sidebar). */
    function showFinished(chat) {
      resetStage();
      setEmpty(false);
      setTitle(chat.q);
      addUserMessage(chat.q, [copyAction(() => chat.q)]);
      const msg = addAssistantMessage();
      finishThinking(msg, chat.t, sampleWords(Math.max(1, Math.round((chat.t * 1000) / T.wordSwap))));
      msg.answer.innerHTML = window.Markdown.render(chat.a);
      finishActions(msg, chat);
      enableReply();
      renderPlayRecents();
      ui.thread.scrollTop = 0;
    }

    function openChat(chat) {
      cancelRun();
      mainListed = true; // once you've been to another chat, keep the shared one in reach
      active = chat;
      showFinished(chat);
    }

    /** Play a chat from scratch: cursor, typing, thinking, streaming. */
    async function run(chat) {
      active = chat;
      resetStage();
      setEmpty(true);
      setTitle("");
      renderPlayRecents();
      ui.thread.scrollTop = 0;

      await sleep(T.startDelay);
      await moveCursorTo(ui.fake, 0.12, 0.5);
      await click(ui.fake);
      ui.composer.classList.add("focused");

      await typeOut(chat.q);
      await sleep(T.afterTyping);

      await moveCursorTo(ui.send);
      await click(ui.send);

      ui.composer.classList.remove("focused");
      ui.cursor.classList.remove("visible");
      setTyped("");
      setEmpty(false);
      addUserMessage(chat.q, [copyAction(() => chat.q)]);
      setTitle(chat.q);
      if (chat === main) mainListed = true;
      renderPlayRecents();
      const msg = addAssistantMessage();
      msg.row.classList.add("is-busy");
      scrollToEnd();
      await sleep(T.afterSend);

      await think(msg, chat.t);
      await streamAnswer(msg, chat.a);

      finishActions(msg, chat);
      enableReply();
      scrollToEnd();
    }

    function play(chat) {
      cancelRun();
      run(chat).catch((e) => {
        if (e !== CANCELLED) throw e;
      });
    }

    play(main);
  }

  /* ───────────── boot ───────────── */

  applyDefs();
  applyIcons();
  initSidebar();

  let data;
  try {
    data = readLink();
  } catch {
    initCreate({ error: true });
    return;
  }
  if (data) initPlay(data);
  else initCreate({ draft: readDraft() });
})();
