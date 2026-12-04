# Let Me Claude That For You

A parody of "Let Me Google That For You", styled like the Claude desktop app.

Type the question they should have asked, press send, then type Claude's reply and send that too. The share dialog gives you a link. Opening the link plays the chat: a cursor clicks the composer, types the question, presses send, Claude "thinks" through some silly words, and the reply streams in a chunk at a time.

Live at https://carnationcrab.github.io/Oh-for-sure-one-sec/

It's a static site with no build step and no backend.

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Links

| Form | Example |
| --- | --- |
| Generated (recommended) | `?c=<base64url JSON {q, a, t}>`, which handles emoji and newlines cleanly |
| Hand-written | `?q=how%20do%20I%20exit%20vim&a=Press%20Esc%2C%20then%20%60%3Aq!%60&t=5` |

- `q` is the question that gets typed out.
- `a` is the answer, which supports light Markdown (bold, italics, code, code blocks, lists, quotes, links).
- `t` is how many seconds Claude pretends to think (optional; it's clamped to the range set in the defs).

Press **Esc** during playback to jump to the end. After playback, typing a reply starts a new chat with that as the question.

When a reply finishes, the buttons under it let you **copy the whole response**, formatted for Docs, Slack or email, or as plain Markdown in a text editor. You can also **download it as a Markdown file** with the question as its heading.

## Link previews

Chat apps read a page's raw HTML without running its JavaScript, so the page title, description and preview image are written into `index.html` by a small script. Every shared link opens the same page, so they all get the same preview card, including links made before the preview tags existed.

After changing `meta` or `brand` in `js/defs.js`, run:

```sh
node scripts/build.js           # rewrites the preview tags, favicon.svg and og-image.png
node scripts/build.js --check   # fails if index.html or favicon.svg are out of date
```

The image is rendered with Playwright when it's installed; otherwise the existing `og-image.png` is kept.

## Changing the words

All user-facing text lives in **`js/defs.js`**: interface labels, placeholders, greetings, the share dialog, the whimsical thinking words, the spinner glyphs, and the example chats listed under Recents. The animation timings are there too. `index.html` and `js/app.js` contain no copy; elements are filled in through `data-def="path.to.text"` attributes.

To add more thinking words, append them to `thinkingWords`.

## Files

```
index.html        page shell (no copy; preview tags are generated)
css/styles.css    styles (light and dark)
js/defs.js        every string and timing
js/markdown.js    small, HTML-escaping Markdown renderer
js/app.js         link encoding, composing a chat, and the playback animation
scripts/build.js  writes link-preview tags, favicon.svg and og-image.png from defs.js
```

---

A parody. It isn't affiliated with or endorsed by Anthropic.
