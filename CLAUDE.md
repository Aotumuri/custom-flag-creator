# CLAUDE.md

@.claude/Instructions/UserRequests.md

## Claude Notes

<!-- Claude can freely edit below this line. Share project knowledge across sessions: conventions, structure, commands, and gotchas, so that later agents stay consistent with existing decisions. -->

### Project overview

- Static GitHub Pages site for building layered flags from SVG parts. There is no build step and no `package.json`.
- Plain browser JavaScript as ES modules. Keep it vanilla unless the user asks for a framework. The Vue, pnpm and uv rules in `UserRequests.md` do not apply here.
- Serve locally with `python3 -m http.server 4173` from the repo root, then open `http://localhost:4173/`.

### Layout

- `index.html`, `styles.css`, `components.css`: main app page and styles.
- `app/main.js`: entry point. `app/model.js` holds state. `app/share*.js` and `app/base64url.js` encode and decode URL share codes. `app/svg*.js` build and download SVG. `app/catalog.js` lists the assets.
- `custom/*.svg`: flag parts. The asset id is the file name without `.svg`, and `catalog.js` maps each id to a label and a share code.
- `svg/index.html`: standalone SVG page.
- `tests/*.test.mjs`: Node built-in test runner tests.

### Commands

- Tests: `node --test tests/*.test.mjs` (Node 18+, no dependencies). Run `node --test tests/` alone fails with a module-not-found error.

### Conventions and gotchas

- Share codes are the compatibility surface. Changing `assetDefinitions` codes in `catalog.js` or the payload format in `share*.js` breaks existing links, so cover any change with tests.
- Every commit must include `Co-Authored-By: Aotumuri <Aotumuri.YT@gmail.com>`, as the user requested.
- Commit directly to `main` unless the user asks for a branch or PR.
- Run the tests after each code change, and check the README's share-link section for staleness.
