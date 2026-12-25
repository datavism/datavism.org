# Parked pages

These are the pages of the site as it stood until December 2026: the landing
page, the network map, the lines and stations, the underground case files, the
manifesto, the GHOST chat, the archive, connect, onboarding and the progress
preview. They were moved here from `src/pages/` when "Underground Berlin" became
the front page. Astro no longer builds or routes them, and their old addresses
answer with the 404 page.

Nothing was deleted. The files kept their folder depth, so their imports still
resolve and `npm run check` still type-checks them. To bring a page back, move
it to the same path under `src/pages/`:

```bash
git mv src/parked/manifesto.astro src/pages/manifesto.astro
```

`index.astro` in this folder is the earlier landing page. Its address is taken,
so it needs a new path.

Live: `/` and `/de/` (Underground Berlin), `/legal`, the 404 page, and
`/command` (unlinked, noindex).
