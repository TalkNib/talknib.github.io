# TalkNib website

English and Persian static pages for https://talknib.github.io/. Use Node 24, run `npm ci`, then `npm run dev` or `npm run build`. The Pages workflow pulls release assets and model metadata from the matching TalkNib tag on push and every 30 minutes. Run `node scripts/sync.mjs` to refresh locally.

Release status follows GitHub’s latest published stable release. Drafts, prereleases and tags without a release do not unlock translation. Pages builds refresh the static HTML for search engines. Missing installers link to the release instead of an older binary. The language catalog can fall back to the bundled snapshot.
The browser also checks the latest public release without credentials or a referrer and retains the static HTML when offline or rate limited. Run `node --test` to verify release handling.
