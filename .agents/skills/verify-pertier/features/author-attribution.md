# Author attribution and source link

The header includes a GitHub logo link next to the theme toggle pointing to `https://github.com/zytact/pertier`, and the footer credits Arnab with `Made with ❤️ by Arnab`, where `Arnab` links to `https://zytact.com`. Both open in a new tab.

## Sub-features

- Header link with `aria-label="View source on GitHub"` pointing to `https://github.com/zytact/pertier`, with `target="_blank"` and `rel="noopener noreferrer"`, containing the GitHub SVG icon.
- Footer line `Made with ❤️ by Arnab` below the data methodology notes, where `Arnab` links to `https://zytact.com` with `target="_blank"` and `rel="noopener noreferrer"`.
- Both links remain visible in light and dark themes and at desktop and mobile widths.

## How to get to it (user POV)

- Click the GitHub icon next to the sun button at the right of the header.
- Scroll to the footer on any view, or filter to a single plan and model so the footer sits near the initial viewport.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open '/?plan=Claude+Ultra&model=claude-opus-5.5'
node $D wait 'header a[aria-label="View source on GitHub"]'
node $D eval '(() => { const a = document.querySelector("header a[aria-label=\"View source on GitHub\"]"); return a ? { href: a.href, target: a.target, rel: a.rel, hasSvg: Boolean(a.querySelector("svg")) } : null; })()'
node $D shot .verify/evidence/<run>/header-github-link.png
node $D wait 'footer a[href="https://zytact.com"]'
node $D text 'footer'
node $D eval '(() => { const a = document.querySelector("footer a[href=\"https://zytact.com\"]"); return a ? { text: a.textContent, href: a.href, target: a.target, rel: a.rel, line: a.parentElement?.innerText } : null; })()'
node $D shot .verify/evidence/<run>/author-attribution.png
```

For a mobile-width check:

```bash
PERTIER_VIEWPORT=390x844 node $D open '/?plan=Claude+Ultra&model=claude-opus-5.5'
PERTIER_VIEWPORT=390x844 node $D wait 'header a[aria-label="View source on GitHub"]'
PERTIER_VIEWPORT=390x844 node $D eval 'document.querySelector("footer")?.scrollIntoView({ block: "end" })'
PERTIER_VIEWPORT=390x844 node $D text 'footer'
PERTIER_VIEWPORT=390x844 node $D shot .verify/evidence/<run>/author-attribution-mobile.png
```

Proof: the header anchor has `href` `https://github.com/zytact/pertier`, `target` `_blank`, `rel` `noopener noreferrer`, and an `<svg>` icon; `footer` contains `Made with ❤️ by Arnab` with `href` `https://zytact.com/`, `target` `_blank`, and `rel` `noopener noreferrer`; both are visible in the screenshots.

## Gotchas

- `wait` scrolls the matched element to the center of the viewport, so take the header screenshot before calling `wait` on `footer` (or scroll back to top).
- With all plans selected, the chart list extends far below the fold. Filtering to one plan and model (or scrolling `footer` into view) puts the footer in the screenshot viewport.
