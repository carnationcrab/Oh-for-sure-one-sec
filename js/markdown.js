/*
 * markdown.js — a tiny, safe Markdown renderer for the "Claude" answers.
 *
 * Everything is HTML-escaped before any formatting is applied, so link
 * creators can't inject markup. It is forgiving of half-finished input,
 * because it re-renders on every streamed chunk.
 *
 * Supports: paragraphs, line breaks, # headings, - / * / 1. lists,
 * > quotes, ``` code fences, `inline code`, **bold**, *italic*, _italic_,
 * ~~strike~~ and [links](https://…).
 */
(function () {
  const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESCAPES[c]);

  function inline(src) {
    // Split out code spans first so nothing inside them gets formatted.
    return String(src)
      .split(/(`[^`\n]+`)/g)
      .map((part) => {
        if (/^`[^`\n]+`$/.test(part)) return "<code>" + esc(part.slice(1, -1)) + "</code>";
        let h = esc(part);
        h = h.replace(
          /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,
          (_, text, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`
        );
        h = h.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
        h = h.replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
        h = h.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");
        h = h.replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");
        h = h.replace(/(^|[^_\w])_(?!\s)([^_\n]+?)_(?![_\w])/g, "$1<em>$2</em>");
        return h;
      })
      .join("");
  }

  const RE = {
    fence: /^\s*```/,
    heading: /^(#{1,6})\s+(.*)$/,
    ul: /^\s*[-*+]\s+(.*)$/,
    ol: /^\s*(\d+)[.)]\s+(.*)$/,
    quote: /^\s*>\s?(.*)$/,
    blank: /^\s*$/,
    rule: /^\s*([-*_])(\s*\1){2,}\s*$/,
  };

  function render(src) {
    const lines = String(src).replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let para = [];
    let i = 0;

    const flush = () => {
      if (para.length) out.push("<p>" + para.map(inline).join("<br>") + "</p>");
      para = [];
    };

    while (i < lines.length) {
      const line = lines[i];
      let m;

      if (RE.fence.test(line)) {
        flush();
        const buf = [];
        i++;
        while (i < lines.length && !RE.fence.test(lines[i])) buf.push(lines[i++]);
        i++; // closing fence (if there is one yet)
        out.push("<pre><code>" + esc(buf.join("\n")) + "</code></pre>");
        continue;
      }
      if (RE.blank.test(line)) {
        flush();
        i++;
        continue;
      }
      if (RE.rule.test(line)) {
        flush();
        out.push("<hr>");
        i++;
        continue;
      }
      if ((m = line.match(RE.heading))) {
        flush();
        const level = Math.min(m[1].length + 2, 6); // keep headings modest inside a chat bubble
        out.push(`<h${level}>${inline(m[2])}</h${level}>`);
        i++;
        continue;
      }
      if (RE.ul.test(line) || RE.ol.test(line)) {
        flush();
        const ordered = !RE.ul.test(line);
        const re = ordered ? RE.ol : RE.ul;
        const start = ordered ? parseInt(line.match(RE.ol)[1], 10) : 1;
        const items = [];
        while (i < lines.length && re.test(lines[i])) {
          const mm = lines[i].match(re);
          items.push("<li>" + inline(ordered ? mm[2] : mm[1]) + "</li>");
          i++;
        }
        const tag = ordered ? "ol" : "ul";
        const attr = ordered && start !== 1 ? ` start="${start}"` : "";
        out.push(`<${tag}${attr}>${items.join("")}</${tag}>`);
        continue;
      }
      if (RE.quote.test(line)) {
        flush();
        const buf = [];
        while (i < lines.length && RE.quote.test(lines[i])) buf.push(lines[i++].match(RE.quote)[1]);
        out.push("<blockquote>" + render(buf.join("\n")) + "</blockquote>");
        continue;
      }
      para.push(line);
      i++;
    }
    flush();
    return out.join("");
  }

  window.Markdown = { render, inline, escape: esc };
})();
