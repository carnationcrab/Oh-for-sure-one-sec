/*
 * app.js — behaviour only. All copy and timings come from window.DEFS (js/defs.js).
 *
 * Routes:
 *   ./                      → create view (build a link)
 *   ./?c=<base64url json>   → play view   ({ q, a, t })
 *   ./?q=…&a=…[&t=…]        → play view   (plain, hand-written links)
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
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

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

  function clampThink(t) {
    const n = Number(t);
    return clamp(Number.isFinite(n) ? n : T.thinkingDefaultSeconds, T.thinkingMinSeconds, T.thinkingMaxSeconds);
  }

  function readLink() {
    const params = new URLSearchParams(location.search);
    let data = null;
    if (params.has("c")) data = decodePayload(params.get("c"));
    else if (params.has("q")) data = { q: params.get("q"), a: params.get("a"), t: params.get("t") };
    else return null;

    if (!data || typeof data.q !== "string" || typeof data.a !== "string" || !data.q.trim() || !data.a.trim()) {
      throw new Error("bad link");
    }
    return { q: data.q, a: data.a, t: clampThink(data.t) };
  }

  function buildLink(data) {
    const url = new URL(location.href);
    url.search = "?c=" + encodePayload(data);
    url.hash = "";
    return url.toString();
  }

  /* ───────────── copy injection ───────────── */

  function applyDefs() {
    document.querySelectorAll("[data-def]").forEach((el) => {
      const value = getDef(el.dataset.def) ?? "";
      if (el.hasAttribute("data-def-markdown")) el.innerHTML = window.Markdown.inline(value);
      else el.textContent = value;
    });
    document.querySelectorAll("[data-def-placeholder]").forEach((el) => {
      const value = getDef(el.dataset.defPlaceholder) ?? "";
      if ("placeholder" in el) el.placeholder = value;
      else el.dataset.placeholder = value;
    });
    document.querySelectorAll("[data-def-aria-label]").forEach((el) => {
      el.setAttribute("aria-label", getDef(el.dataset.defAriaLabel) ?? "");
    });

    // Brand name with the middle word highlighted.
    const name = document.querySelector('[data-role="brand-name"]');
    name.textContent = "";
    D.brand.nameParts.forEach((part, i) => {
      const span = document.createElement("span");
      span.textContent = part;
      if (i === 1) span.className = "brand-accent";
      name.appendChild(span);
    });

    document.title = D.meta.title;
    document.querySelector('meta[name="description"]').content = D.meta.description;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90" fill="#d97757">${window.Markdown.escape(D.brand.mark)}</text></svg>`;
    $("favicon").href = "data:image/svg+xml," + encodeURIComponent(svg);
  }

  function show(viewId) {
    ["create-view", "play-view", "error-view"].forEach((id) => ($(id).hidden = id !== viewId));
  }

  /* ───────────── create view ───────────── */

  function initCreate() {
    show("create-view");

    const form = $("create-form");
    const qIn = $("q-input");
    const aIn = $("a-input");
    const tIn = $("t-input");
    const tOut = $("t-output");
    const err = $("create-error");
    const result = $("result");
    const linkOut = $("link-output");
    const copyBtn = $("copy-btn");
    const previewBtn = $("preview-btn");
    const warn = $("length-warning");
    const nextExample = bag(D.examples);

    tIn.min = T.thinkingMinSeconds;
    tIn.max = T.thinkingMaxSeconds;
    tIn.value = T.thinkingDefaultSeconds;
    const syncThink = () => (tOut.textContent = fmt(D.create.thinkValue, { seconds: tIn.value }));
    tIn.addEventListener("input", syncThink);
    syncThink();

    const showError = (msg) => {
      err.textContent = msg;
      err.hidden = !msg;
    };
    // Any edit invalidates a previously generated link.
    [qIn, aIn, tIn].forEach((el) => el.addEventListener("input", () => (result.hidden = true)));

    $("example-btn").addEventListener("click", () => {
      const ex = nextExample();
      qIn.value = ex.q;
      aIn.value = ex.a;
      result.hidden = true;
      showError("");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = qIn.value.trim();
      const a = aIn.value.trim();
      if (!q) return showError(D.create.errors.missingQuestion), qIn.focus();
      if (!a) return showError(D.create.errors.missingAnswer), aIn.focus();
      showError("");

      const link = buildLink({ q, a, t: Number(tIn.value) });
      linkOut.value = link;
      previewBtn.href = link;
      copyBtn.textContent = D.create.copyButton;
      warn.hidden = link.length <= T.longLinkWarning;
      warn.textContent = fmt(D.create.lengthWarning, { length: link.length });
      result.hidden = false;
      linkOut.focus();
      linkOut.select();
    });

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(linkOut.value);
      } catch {
        linkOut.select();
        if (!document.execCommand || !document.execCommand("copy")) {
          return showError(D.create.errors.copyFailed);
        }
      }
      copyBtn.textContent = D.create.copiedButton;
      setTimeout(() => (copyBtn.textContent = D.create.copyButton), 1600);
    });
  }

  /* ───────────── play view ───────────── */

  function initPlay(data) {
    show("play-view");
    document.title = D.meta.playTitle;

    const el = {
      step: $("step-text"),
      greeting: $("greeting"),
      convo: $("conversation"),
      composer: $("composer"),
      input: $("fake-input"),
      typed: $("typed"),
      send: $("fake-send"),
      cursor: $("fake-cursor"),
      skip: $("skip-btn"),
      done: $("done"),
      doneLine: $("done-line"),
      replay: $("replay-btn"),
    };

    const nextWord = bag(D.thinkingWords);
    const nextDoneLine = bag(D.play.doneLines);

    // Skipping: every pending sleep resolves at once and all later ones are instant.
    let fast = false;
    let runId = 0;
    const pending = new Set();
    const sleep = (ms) =>
      fast
        ? Promise.resolve()
        : new Promise((resolve) => {
            const finish = () => {
              clearTimeout(timer);
              pending.delete(finish);
              resolve();
            };
            const timer = setTimeout(finish, ms);
            pending.add(finish);
          });
    const skip = () => {
      if (fast) return;
      fast = true;
      el.cursor.classList.add("instant");
      [...pending].forEach((f) => f());
    };
    el.skip.addEventListener("click", skip);
    document.addEventListener("keydown", (e) => e.key === "Escape" && skip());
    el.replay.addEventListener("click", () => run());

    const setStep = (key) => {
      el.step.textContent = D.play.steps[key];
      el.step.parentElement.dataset.step = key;
    };

    /* fake mouse */
    const TIP = { x: 4, y: 3 }; // where the arrow's point sits inside the cursor svg
    let cursorPos = null;
    function placeCursor(x, y, animate) {
      el.cursor.style.transitionDuration = animate && !fast ? T.cursorMove + "ms" : "0ms";
      el.cursor.style.transform = `translate(${x - TIP.x}px, ${y - TIP.y}px)`;
      cursorPos = { x, y };
    }
    async function moveCursorTo(target, fx = 0.5, fy = 0.5) {
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
      const r = target.getBoundingClientRect();
      if (!cursorPos) {
        placeCursor(window.innerWidth * 0.82, window.innerHeight * 0.92, false);
        void el.cursor.offsetWidth; // commit the start position before animating
      }
      el.cursor.classList.add("visible");
      placeCursor(r.left + r.width * fx, r.top + r.height * fy, true);
      await sleep(T.cursorMove);
    }
    async function click(target) {
      el.cursor.classList.add("clicking");
      target.classList.add("pressed");
      await sleep(T.clickHold);
      el.cursor.classList.remove("clicking");
      target.classList.remove("pressed");
      await sleep(T.afterClick);
    }

    /* typing */
    function setTyped(text) {
      el.typed.textContent = text;
      el.input.classList.toggle("is-empty", !text);
    }
    async function typeOut(text) {
      const chars = Array.from(text);
      let shown = "";
      for (const ch of chars) {
        if (fast) break;
        shown += ch;
        setTyped(shown);
        await sleep(rand(T.typeMin, T.typeMax) + (/[.,!?;:]/.test(ch) ? T.punctuationPause : 0));
      }
      setTyped(text);
    }

    /* conversation */
    const scrollConvo = () => (el.convo.scrollTop = el.convo.scrollHeight);

    function addUserMessage(text) {
      const row = document.createElement("div");
      row.className = "msg msg-user";
      const bubble = document.createElement("div");
      bubble.className = "bubble";
      bubble.textContent = text;
      bubble.setAttribute("aria-label", D.play.userLabel);
      row.appendChild(bubble);
      el.convo.appendChild(row);
      scrollConvo();
    }

    function addAssistantMessage() {
      const row = document.createElement("div");
      row.className = "msg msg-assistant";
      row.setAttribute("aria-label", D.play.assistantLabel);
      row.innerHTML = `
        <div class="avatar" aria-hidden="true"></div>
        <div class="msg-body">
          <div class="thinking">
            <span class="thinking-word"></span>
            <span class="thinking-meta"></span>
          </div>
          <div class="answer md"></div>
        </div>`;
      row.querySelector(".avatar").textContent = D.brand.mark;
      el.convo.appendChild(row);
      scrollConvo();
      return {
        thinking: row.querySelector(".thinking"),
        word: row.querySelector(".thinking-word"),
        meta: row.querySelector(".thinking-meta"),
        answer: row.querySelector(".answer"),
        avatar: row.querySelector(".avatar"),
      };
    }

    async function think(msg, seconds) {
      const started = performance.now();
      let frame = 0;
      const frames = D.spinnerFrames;
      const tickSpinner = () => (msg.avatar.textContent = frames[frame++ % frames.length]);
      const swapWord = () => {
        msg.word.textContent = fmt(D.play.thinkingTemplate, { word: nextWord() });
        msg.word.classList.remove("swap");
        void msg.word.offsetWidth;
        msg.word.classList.add("swap");
      };
      const tickMeta = () =>
        (msg.meta.textContent = fmt(D.play.thinkingMeta, {
          seconds: Math.floor((performance.now() - started) / 1000),
        }));

      tickSpinner();
      swapWord();
      tickMeta();
      msg.avatar.classList.add("busy");
      msg.avatar.classList.add("thinking-now");
      const timers = [
        setInterval(tickSpinner, T.spinnerFrame),
        setInterval(swapWord, T.wordSwap),
        setInterval(tickMeta, 250),
      ];
      await sleep(seconds * 1000);
      timers.forEach(clearInterval);
      msg.avatar.textContent = D.brand.mark;
      msg.avatar.classList.remove("thinking-now");

      msg.thinking.classList.add("finished");
      msg.thinking.textContent = fmt(D.play.thoughtFor, { seconds });
    }

    function addStreamCaret(container) {
      let target = container;
      while (target.lastElementChild && target.lastElementChild.tagName !== "BR") {
        target = target.lastElementChild;
      }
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
        scrollConvo();
        await sleep(rand(T.chunkDelayMin, T.chunkDelayMax));
      }
      msg.answer.innerHTML = window.Markdown.render(text);
      msg.avatar.classList.remove("busy");
      scrollConvo();
    }

    /* the whole show */
    async function run() {
      const me = ++runId;
      const alive = () => me === runId;
      fast = false;
      cursorPos = null;
      el.cursor.classList.remove("visible", "instant", "clicking");
      el.convo.textContent = "";
      el.greeting.hidden = false;
      el.done.hidden = true;
      el.skip.hidden = false;
      el.send.disabled = true;
      el.composer.classList.remove("focused");
      setTyped("");
      setStep("moveToInput");

      await sleep(T.startDelay);
      if (!alive()) return;

      await moveCursorTo(el.input, 0.15, 0.5);
      await click(el.input);
      el.composer.classList.add("focused");
      if (!alive()) return;

      setStep("typing");
      await typeOut(data.q);
      el.send.disabled = false;
      await sleep(T.afterTyping);
      if (!alive()) return;

      setStep("send");
      await moveCursorTo(el.send);
      await click(el.send);
      if (!alive()) return;

      el.greeting.hidden = true;
      el.composer.classList.remove("focused");
      el.send.disabled = true;
      setTyped("");
      el.cursor.classList.remove("visible");
      addUserMessage(data.q);
      await sleep(T.afterSend);
      if (!alive()) return;

      setStep("thinking");
      const msg = addAssistantMessage();
      await think(msg, data.t);
      if (!alive()) return;

      setStep("streaming");
      await streamAnswer(msg, data.a);
      await sleep(T.afterStream);
      if (!alive()) return;

      setStep("done");
      el.skip.hidden = true;
      el.doneLine.textContent = nextDoneLine();
      el.done.hidden = false;
      el.done.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    run();
  }

  /* ───────────── boot ───────────── */

  applyDefs();
  let data;
  try {
    data = readLink();
  } catch {
    show("error-view");
    return;
  }
  if (data) initPlay(data);
  else initCreate();
})();
