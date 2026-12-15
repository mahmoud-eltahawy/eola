# Releasing

## Versioning

`package.json` follows semantic versioning and every release gets a `CHANGELOG.md` entry. Content
rewrites and UX changes are minor versions; a breaking change to stored progress is major.

## Procedure

1. Run the full local gate:
   ```bash
   bun run check
   bun run build
   bun run perf
   bun run accuracy
   bun run e2e
   E2E_WINDOW=360,640 bun run scripts/e2e.ts
   E2E_WINDOW=640,360 bun run scripts/e2e.ts
   ```
2. Bump the version and add the changelog entry.
3. If the app shell changed, bump `VERSION` in `public/sw.js` (hashed assets are cached at runtime,
   but the shell entry must be refreshed).
4. Commit and tag: `git tag vX.Y.Z`.
5. Deploy the `dist/` directory from the tagged commit.

## Preview and rollback

- A preview deployment is any `dist/` built from a pull-request commit and served on a temporary URL;
  no application state lives on the server, so previews are safe.
- Rollback means redeploying `dist/` from the previous tag. Stored progress is versioned
  (`src/app/persistence.ts`), so a rollback never corrupts a reader's local data; a newer schema is
  discarded rather than misread.

## Deployment-dependent metadata

`index.html` currently uses relative Open Graph image URLs and has no canonical URL because the public
address is not fixed in this repository. When the site gets its final URL, add:

```html
<link rel="canonical" href="https://…/">
<meta property="og:url" content="https://…/">
<meta property="og:image" content="https://…/og.png">
```
