# Fractal Comment Layer

A lightweight CSS/DOM element commenting tool prototype.

## What it does

- Select real webpage elements and attach comments.
- Pin comments to CSS selectors / DOM paths.
- Store viewport, bounding box, quote/text fingerprint, URL, and page context.
- Review comments in a side panel.
- Export comments as structured markdown / JSON-friendly payloads.

## Files

- `index.html` — design/spec mockup page.
- `fractal-comment-layer.js` — embeddable comment layer script.
- `fractal-comment-plugin.js` — alternate richer prototype plugin.

## Quick local run

Run a static server from this directory, then open the served URL in a browser.

## Embed prototype

```html
<script src="./fractal-comment-layer.js" data-page-id="my-page"></script>
```

Then toggle **Comment mode**, click an element, and add a comment.

## Status

Prototype/design artifact. Not production-ready yet: persistence is localStorage, auth/backend sync is not implemented, and selector stability needs hardening before real team use.
