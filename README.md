# Custom Flag Creator

Static GitHub Pages site for building layered flags from the SVG parts in `custom/`.

## Local preview

Serve the repository root with any static file server. One simple option is:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173/`.

## GitHub Pages

1. Push the repository to GitHub.
2. In the repository settings, set Pages to deploy from GitHub Actions.
3. Push to `main` or run the `Deploy Pages` workflow manually.

## Share links

The flag state is encoded into the URL hash as `#f=<payload>`. The encoder writes whichever of two
formats is shorter:

- **Compact** (`!` prefix): one token per layer for the part code, colour and optional transform.
- **Shared colors** (`*` prefix): each custom colour is listed once in a header, and layers refer to it
  by index. It is used only when that is shorter, so flags with few repeated custom colours keep the
  compact form.

Each part is written as one character. Parts added after the single-character codes ran out use an escape
marker `@` followed by two characters.

Links made by earlier versions, including the older JSON payloads, still decode.
