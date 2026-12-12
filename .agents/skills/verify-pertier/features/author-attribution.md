# Author attribution

The footer credits Arnab at the bottom of the page with `Made with ❤️ by Arnab`, where `Arnab` links to `https://zytact.com` in a new tab.

## Sub-features

- Renders `Made with ❤️ by Arnab` in `<footer>` below the data methodology notes.
- Links `Arnab` to `https://zytact.com` with `target="_blank"` and `rel="noopener noreferrer"`.
- Visible on both desktop and mobile viewports.

## How to get to it (user POV)

- Scroll to the footer on any view, or filter to a single plan and model so the footer sits in the initial viewport.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open '/?plan=Claude+Ultra&model=claude-opus-5.5'
node $D wait 'footer a[href="https://zytact.com"]'
node $D text 'footer'
node $D eval '(() => { const a = document.querySelector("footer a[href=\"https://zytact.com\"]"); return a ? { text: a.textContent, href: a.href, target: a.target, rel: a.rel, line: a.parentElement?.innerText } : null; })()'
node $D shot .verify/evidence/<run>/author-attribution.png
```

For a mobile-width check:

```bash
PERTIER_VIEWPORT=390x844 node $D open '/?plan=Claude+Ultra&model=claude-opus-5.5'
PERTIER_VIEWPORT=390x844 node $D eval 'document.querySelector("footer")?.scrollIntoView({ block: "end" })'
PERTIER_VIEWPORT=390x844 node $D text 'footer'
PERTIER_VIEWPORT=390x844 node $D shot .verify/evidence/<run>/author-attribution-mobile.png
```

Proof: `footer` contains the line `Made with ❤️ by Arnab`, the anchor's `href` is `https://zytact.com/`, `target` is `_blank`, `rel` is `noopener noreferrer`, and the attribution is visible in both desktop and mobile screenshots.

## Gotchas

- With all plans selected, the chart list extends far below the fold. Filtering to one plan and model (or scrolling `footer` into view) puts the footer in the screenshot viewport.
