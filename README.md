# Let Me Claude That For You

A parody of "Let Me Google That For You". Write a question and an answer, get a link, and send it to the person who asked you. Opening the link plays the whole thing out: a fake cursor clicks the box, types the question, presses send, Claude "thinks" through some silly words, and then the answer streams in, chunk by chunk.

It's a static site with no build step and no backend. Open `index.html` through any static server (or GitHub Pages) and it works.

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

Press **Esc** (or "Skip the theatrics") to jump straight to the end.

## Changing the words

All user-facing text lives in **`js/defs.js`**: page copy, step captions, button labels, error messages, the whimsical thinking words, the spinner glyphs, example prompts, and the snarky closing lines. The animation timings are there too. `index.html` and `js/app.js` contain no copy; elements are filled in through `data-def="path.to.text"` attributes.

To add more thinking words, append them to `thinkingWords`.

## Files

```
index.html        page shell (no copy)
css/styles.css    styles (light and dark)
js/defs.js        every string and timing
js/markdown.js    small, HTML-escaping Markdown renderer
js/app.js         link encoding, the create form, and the playback animation
```

---

A parody. It isn't affiliated with or endorsed by Anthropic.
